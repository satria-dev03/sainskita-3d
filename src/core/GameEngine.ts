import * as THREE from 'three';
import {
  CAMP_INFO_BOARD_LINES,
  CLINIC_CASES_DETAIL,
  DIGESTIVE_ORGANS_DETAIL,
  MARKET_STALLS_DETAIL
} from '../data/bab1Data';
import { PlayerCharacter } from '../entities/PlayerCharacter';
import { DEFAULT_SAVE, SaveManager } from '../storage/saveManager';
import { CameraController } from '../systems/CameraController';
import { InputManager } from '../systems/InputManager';
import { InteractionSystem } from '../systems/InteractionSystem';
import { MissionSystem } from '../systems/MissionSystem';
import { CharacterId, GraphicsQuality, SaveData } from '../types/game';
import { UIManager } from '../ui/UIManager';
import { DigestiveLabArea } from '../world/DigestiveLabArea';
import { ExplorerCampWorld } from '../world/ExplorerCampWorld';
import { HealthClinicArea } from '../world/HealthClinicArea';
import { HealthyMarketArea } from '../world/HealthyMarketArea';
import {
  BAB2_QUIZ_QUESTIONS,
  BREATHING_MECHANISMS_DETAIL,
  RESPIRATORY_CLINIC_CASES,
  RESPIRATORY_INFO_BOARD_LINES,
  RESPIRATORY_ORGANS_DETAIL
} from '../data/bab2Data';
import { BreathingWorld } from '../world/BreathingWorld';
export class GameEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private dirLight!: THREE.DirectionalLight;

  private campWorld: ExplorerCampWorld;
  private labArea: DigestiveLabArea;
  private marketArea: HealthyMarketArea;
  private clinicArea: HealthClinicArea;
  private breathingWorld!: BreathingWorld;
  private currentWorldId: 1 | 2 = 1;
  private player: PlayerCharacter | null = null;
  private cameraController: CameraController;
  private inputManager: InputManager;
  private interactionSystem: InteractionSystem;
  private saveManager: SaveManager;
  private uiManager: UIManager;
  private missionSystem!: MissionSystem;

  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private isPlaying = false;
  private clock = new THREE.Clock();
  private autoSaveTimer = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x7dd3fc);
    this.scene.fog = new THREE.Fog(0x7dd3fc, 65, 165);

    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      300
    );

    this.setupLights();

    this.campWorld = new ExplorerCampWorld();
    this.labArea = new DigestiveLabArea();
    this.marketArea = new HealthyMarketArea();
    this.clinicArea = new HealthClinicArea();
    this.scene.add(
      this.campWorld.group,
      this.labArea.group,
      this.marketArea.group,
      this.clinicArea.group
    );
    this.breathingWorld = new BreathingWorld();
    this.breathingWorld.group.visible = false;
    this.scene.add(this.breathingWorld.group);
    this.cameraController = new CameraController(this.camera);
    this.inputManager = new InputManager(canvas, this.cameraController);

    const allInteractables = [
      ...this.campWorld.interactables,
      ...this.labArea.interactables,
      ...this.marketArea.interactables,
      ...this.clinicArea.interactables
    ];
    this.interactionSystem = new InteractionSystem(allInteractables);

    this.saveManager = new SaveManager();
    this.uiManager = new UIManager();

    this.bindEvents();
  }

  private setupLights(): void {
    const hemi = new THREE.HemisphereLight(0xffffff, 0x3f6212, 0.95);
    this.scene.add(hemi);

    this.dirLight = new THREE.DirectionalLight(0xfffbeb, 1.2);
    this.dirLight.position.set(22, 38, 12);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 160;
    const d = 80;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.scene.add(this.dirLight);
  }

  public async init(): Promise<void> {
    const existing = await this.saveManager.loadSave();
    if (existing) {
      this.saveData = existing;
    }
    this.applyGraphicsQuality(this.saveData.settings.quality);
    this.cameraController.setSensitivity(this.saveData.settings.cameraSensitivity);
    this.uiManager.syncSaveOnMenu(existing);

    this.animate();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.uiManager.onStartNewGame = async (char: CharacterId, playerName: string) => {
      this.saveData = structuredClone(DEFAULT_SAVE);
      this.saveData.character = char;
      this.saveData.playerName = playerName.trim() || char;
      await this.saveManager.writeSave(this.saveData);
      this.enterWorld();
    };

    this.uiManager.onContinueGame = () => {
      this.enterWorld();
    };

    this.uiManager.onQualityChange = (q: GraphicsQuality) => {
      this.saveData.settings.quality = q;
      this.applyGraphicsQuality(q);
      this.persistProgress();
    };

    this.uiManager.onSensitivityChange = (val: number) => {
      this.saveData.settings.cameraSensitivity = val;
      this.cameraController.setSensitivity(val);
      this.persistProgress();
    };

    this.uiManager.onSaveManual = async () => {
      await this.persistProgress(true);
    };

    this.uiManager.onResetSave = async () => {
      await this.saveManager.clearSave();
      this.saveData = structuredClone(DEFAULT_SAVE);
      this.uiManager.syncSaveOnMenu(null);
      this.uiManager.showToast('Progres tersimpan berhasil dihapus.');
    };
    this.uiManager.onSelectWorld = (worldId) => {
      this.switchWorld(worldId);
    };
    this.inputManager.onJump = () => {
      if (this.isPlaying && this.player) this.player.jump();
    };

    this.inputManager.onInteract = () => {
      if (this.isPlaying) this.handleInteraction();
    };

    this.inputManager.onPause = () => {
      if (this.isPlaying) this.uiManager.openModal('pause-menu');
    };
  }

  private enterWorld(): void {
    if (this.player) {
      this.scene.remove(this.player.group);
    }
    this.player = new PlayerCharacter(this.saveData.character);
    this.player.group.position.set(
      this.saveData.position.x,
      this.saveData.position.y,
      this.saveData.position.z
    );
    this.scene.add(this.player.group);

    const journalObj = this.campWorld.interactables.find((o) => o.id === 'item_explorer_journal');
    if (journalObj?.mesh && this.saveData.collectedSupplies.includes('item_explorer_journal')) {
      journalObj.mesh.visible = false;
    }

    if (this.saveData.completedMissions.includes('misi_1')) {
      this.campWorld.unlockLabGate();
    }

    this.missionSystem = new MissionSystem(this.saveData, (xp, coins, stars, badgeId) => {
      this.saveData.xp += xp;
      this.saveData.coins += coins;
      this.saveData.stars += stars;
      this.saveData.level = Math.floor(this.saveData.xp / 100) + 1;

      if (badgeId && !this.saveData.badges.includes(badgeId)) {
        this.saveData.badges.push(badgeId);
        this.uiManager.renderBadges(this.saveData.badges);
      }

      this.uiManager.showToast(`Hadiah: +${xp} XP, +${coins} Koin${stars ? `, +${stars} Bintang` : ''}!`);
      this.uiManager.updateHUD(this.saveData, this.missionSystem.getStatusView());
      this.persistProgress();
    });

    this.uiManager.showGameHUD();
    this.uiManager.updateHUD(this.saveData, this.missionSystem.getStatusView());
    this.isPlaying = true;
  }
   public switchWorld(worldId: 1 | 2): void {
    this.currentWorldId = worldId;
    const isW1 = worldId === 1;

    this.campWorld.group.visible = isW1;
    this.labArea.group.visible = isW1;
    this.marketArea.group.visible = isW1;
    this.clinicArea.group.visible = isW1;
    this.breathingWorld.group.visible = !isW1;

    if (isW1) {
      this.scene.background = new THREE.Color(0x7dd3fc);
      this.scene.fog = new THREE.Fog(0x7dd3fc, 65, 165);
      this.interactionSystem.setObjects([
        ...this.campWorld.interactables,
        ...this.labArea.interactables,
        ...this.marketArea.interactables,
        ...this.clinicArea.interactables
      ]);
      if (this.player) this.player.group.position.set(0, 0, 6);
      this.uiManager.showToast('Memasuki World 1 — Healthy Body Island');
    } else {
      this.scene.background = new THREE.Color(0xa5f3fc);
      this.scene.fog = new THREE.Fog(0xa5f3fc, 65, 165);
      this.interactionSystem.setObjects(this.breathingWorld.interactables);
      if (this.player) this.player.group.position.set(0, 0, 6);
      this.uiManager.showToast('Memasuki World 2 — Breathing World!');
    }
  }
  private handleInteraction(): void {
    const target = this.interactionSystem.nearestObject;
    if (!target || !this.player) return;

    this.player.triggerInteractAnim();

    if (target.id === 'camp_info_board') {
      this.uiManager.openDialogue(target.name, CAMP_INFO_BOARD_LINES);
      return;
    }

    if (target.id === 'gate_digestive_lab') {
      if (this.campWorld.isGateUnlocked) {
        this.uiManager.openDialogue(target.name, [
          'Gerbang Digestive Laboratory sudah terbuka! Silakan berjalan lurus melewati jembatan utara menuju pelataran laboratorium.'
        ]);
      } else {
        this.uiManager.openDialogue(target.name, [
          'Gerbang menuju Digestive Laboratory masih terkunci.',
          'Selesaikan Misi 1 bersama Profesor Sains di Explorer Camp terlebih dahulu!'
        ]);
      }
      return;
    }

    if (target.id === 'item_explorer_journal') {
      if (this.saveData.collectedSupplies.includes('item_explorer_journal')) {
        this.uiManager.showToast('Jurnal Penjelajah sudah ada di dalam tasmu.');
        return;
      }
      const collected = this.missionSystem.collectSupply('item_explorer_journal');
      if (collected && target.mesh) {
        target.mesh.visible = false;
        this.uiManager.openDialogue(
          'Item Ditemukan!',
          [
            'Kamu mengambil Jurnal & Kaca Pembesar Penjelajah!',
            'Catatan di dalamnya bertuliskan: Di mulut terjadi pencernaan mekanis oleh gigi dan kimiawi oleh enzim air liur. Setelah ditelan, makanan didorong kerongkongan menuju lambung dengan gerakan peristaltik.',
            'Segera kembali kepada Profesor Sains untuk melaporkan temuanmu!'
          ],
          () => {
            this.uiManager.updateHUD(this.saveData, this.missionSystem.getStatusView());
          }
        );
      }
      return;
    }

    if (target.id === 'npc_professor') {
      this.handleProfessorDialogue();
      return;
    }

    if (target.type === 'organ') {
      const organKey = target.id.replace('organ_', '');
      const detail = DIGESTIVE_ORGANS_DETAIL.find((d) => d.id === organKey);
      if (detail) {
        const isFirstTime = this.missionSystem.recordOrganInspected(detail.id);
        const progressNote = `Progres Pengamatan Organ Misi 2: ${this.saveData.inspectedOrgans.length}/7 organ selesai diperiksa.`;
        this.uiManager.openDialogue(
          `Stasiun Riset — ${detail.name}`,
          [...detail.explanation, progressNote],
          () => {
            if (isFirstTime) {
              this.uiManager.updateHUD(this.saveData, this.missionSystem.getStatusView());
            }
          }
        );
      }
      return;
    }

    if (target.id === 'lab_food_simulator') {
      this.handleLabSimulatorInteraction();
      return;
    }

    if (target.type === 'stall') {
      const stallKey = target.id.replace('market_stall_', '');
      const stall = MARKET_STALLS_DETAIL.find((s) => s.id === stallKey);
      if (stall) {
        const isFirst = this.missionSystem.recordStallInspected(stall.id);
        const note = `Progres Kunjungan Kios Gizi Misi 4: ${this.saveData.inspectedStalls.length}/4 kios diperiksa.`;
        this.uiManager.openDialogue(
          stall.name,
          [...stall.explanation, note],
          () => {
            if (isFirst) {
              this.uiManager.updateHUD(this.saveData, this.missionSystem.getStatusView());
            }
          }
        );
      }
      return;
    }

    if (target.id === 'npc_nutritionist') {
      this.handleNutritionistDialogue();
      return;
    }

    if (target.id === 'market_isi_piringku') {
      this.handleIsiPiringkuTable();
      return;
    }

    // Interaksi dengan 3 Papan Studi Kasus Gangguan Pencernaan di Health Clinic
    if (target.type === 'clinic_case') {
      const caseKey = target.id.replace('clinic_case_', '');
      const item = CLINIC_CASES_DETAIL.find((c) => c.id === caseKey);
      if (item) {
        const isFirst = this.missionSystem.recordClinicCaseInspected(item.id);
        const note = `Progres Studi Kasus Klinik Misi 5: ${this.saveData.inspectedClinicCases.length}/3 kasus dipelajari.`;
        this.uiManager.openDialogue(
          item.title,
          [...item.explanation, note],
          () => {
            if (isFirst) {
              this.uiManager.updateHUD(this.saveData, this.missionSystem.getStatusView());
            }
          }
        );
      }
      return;
    }

    if (target.id === 'npc_doctor') {
      this.handleDoctorDialogue();
      return;
    }

    if (target.id === 'knowledge_gate_bab1') {
      this.handleKnowledgeGate();
    }
    // --- INTERAKSI WORLD 2: BREATHING WORLD ---
    if (target.id === 'npc_dr_aero') {
      this.uiManager.openDialogue('Dr. Aero', [
        `Selamat datang di World 2 — Breathing World, ${this.saveData.character}!`,
        'Di pulau ini kita akan menjelajahi organ pernapasan manusia di Laboratorium Paru-Paru (Utara) dan Klinik Udara Bersih (Barat).'
      ]);
      return;
    }

    if (target.id === 'board_breathing') {
      this.uiManager.openDialogue(target.name, RESPIRATORY_INFO_BOARD_LINES);
      return;
    }

    if (target.id === 'portal_back_world1') {
      this.switchWorld(1);
      return;
    }

    if (target.id.startsWith('resp_organ_')) {
      const key = target.id.replace('resp_organ_', '');
      const detail = RESPIRATORY_ORGANS_DETAIL.find((d) => d.id === key);
      if (detail) {
        this.uiManager.openDialogue(`Laboratorium Pernapasan — ${detail.name}`, detail.explanation);
      }
      return;
    }

    if (target.id === 'sim_breathing_mechanism') {
      this.uiManager.openDialogue(
        BREATHING_MECHANISMS_DETAIL[0].title,
        BREATHING_MECHANISMS_DETAIL[0].steps
      );
      return;
    }

    if (target.id.startsWith('resp_clinic_')) {
      const key = target.id.replace('resp_clinic_', '');
      const item = RESPIRATORY_CLINIC_CASES.find((c) => c.id === key);
      if (item) {
        this.uiManager.openDialogue(item.title, item.explanation);
      }
      return;
    }

    if (target.id === 'gate_quiz_bab2') {
      const q = BAB2_QUIZ_QUESTIONS[0];
      this.uiManager.openDialogue('Ujian Akhir World 2 — Breathing Gate', [
        `Pertanyaan Evaluasi Bab 2: ${q.question}`,
        `Jawaban Benar: ${q.options[q.correctIndex]} — Selamat! Kamu telah menguasai dasar Sistem Pernapasan Manusia (+150 XP, +50 Koin)!`
      ], () => {
        this.saveData.xp += 150;
        this.saveData.coins += 50;
        this.saveData.level = Math.floor(this.saveData.xp / 100) + 1;
        this.uiManager.updateHUD(this.saveData, this.missionSystem.getStatusView());
        this.persistProgress(true);
      });
      return;
    }
  }

  private handleDoctorDialogue(): void {
    if (this.saveData.completedMissions.includes('misi_5')) {
      this.uiManager.openDialogue('Dokter Sehat', [
        `Luar biasa, ${this.saveData.character}! Kamu sudah lulus ujian akhir Bab 1 dan menyandang gelar Penjaga Tubuh Sehat.`,
        'Buka Peta Dunia di pojok kanan atas untuk melihat World 2: Breathing World yang telah terbuka!'
      ]);
      return;
    }

    this.uiManager.openDialogue('Dokter Sehat', [
      `Halo, ${this.saveData.character}! Selamat datang di Health Clinic.`,
      'Organ pencernaan yang hebat bisa mengalami gangguan jika kita kurang serat, jarang minum air putih, telat makan, atau kurang menjaga kebersihan.',
      'Pelajari ketiga papan studi kasus di sebelah selatan pelataran klinik ini, lalu ujilah kemampuanmu di Knowledge Gate untuk menuntaskan Bab 1!'
    ]);
  }

  private handleKnowledgeGate(): void {
    if (this.saveData.completedMissions.includes('misi_5')) {
      this.uiManager.openDialogue(
        'Portal World 2 — Breathing World',
        [
          'Segel World 2 telah terbuka! Apakah kamu siap berangkat menuju Breathing World untuk mempelajari Sistem Pernapasan Manusia?'
        ],
        () => this.switchWorld(2)
      );
      return;
    }
    if (!this.missionSystem.hasInspectedAllClinicCases()) {
      const count = this.saveData.inspectedClinicCases.length;
      this.uiManager.openDialogue('Knowledge Gate Terkunci', [
        `Kamu baru mempelajari ${count} dari 3 studi kasus gangguan pencernaan di Health Clinic.`,
        'Pelajari ketiga papan kasus (Sembelit, Maag, dan Diare) terlebih dahulu untuk membuka segel ujian akhir Bab 1!'
      ]);
      return;
    }

    this.uiManager.openDialogue(
      'Knowledge Gate — Gerbang Akhir Bab 1',
      [
        'Selamat datang di Knowledge Gate! Selesaikan 5 pertanyaan evaluasi Bab 1 untuk meraih lencana Penjaga Tubuh Sehat dan membuka World 2!'
      ],
      () => {
        this.uiManager.openKnowledgeGateExam(() => {
          const firstClear = this.missionSystem.completeMission5();
          this.uiManager.openDialogue(
            firstClear ? 'SELAMAT! BAB 1 TUNTAS SEMPURNA! 👑' : 'Ujian Knowledge Gate Lulus!',
            [
              'Luar biasa! Kamu berhasil menuntaskan seluruh petualangan di World 1 — Healthy Body Island.',
              'Kamu meraih lencana Penjaga Tubuh Sehat dan membuka segel World 2 — Breathing World pada Peta Dunia!'
            ]
          );
        });
      }
    );
  }

  private handleNutritionistDialogue(): void {
    if (this.saveData.completedMissions.includes('misi_4')) {
      this.uiManager.openDialogue('Ibu Gizi', [
        `Hebat sekali, ${this.saveData.character}! Menu Isi Piringku buatanmu memenuhi seluruh standar gizi seimbang.`,
        'Sekarang berjalanlah ke sisi BARAT Explorer Camp menuju Health Clinic untuk menemui Dokter Sehat (Misi 5)!'
      ]);
      return;
    }

    this.uiManager.openDialogue('Ibu Gizi', [
      `Selamat datang di Healthy Food Market, ${this.saveData.character}! Aku Ibu Gizi.`,
      'Kunjungi keempat kios gizi di pasar ini (Makanan Pokok, Lauk-Pauk, Sayur, dan Buah), lalu susun menu sehatmu di Meja Isi Piringku!'
    ]);
  }

  private handleIsiPiringkuTable(): void {
    if (!this.missionSystem.hasInspectedAllStalls()) {
      const count = this.saveData.inspectedStalls.length;
      this.uiManager.openDialogue('Meja Isi Piringku', [
        `Kamu baru memeriksa ${count} dari 4 kios bahan pangan di Healthy Food Market.`,
        'Kunjungi keempat kios di sudut pasar terlebih dahulu untuk mempelajari fungsi setiap zat gizi!'
      ]);
      return;
    }

    this.uiManager.openIsiPiringkuChallenge(() => {
      const firstClear = this.missionSystem.completeMission4();
      this.uiManager.openDialogue(
        firstClear ? 'Misi 4 Tuntas! 🌟' : 'Menu Isi Piringku Sempurna!',
        [
          'Luar biasa! Piring makanmu berisi karbohidrat sehat, protein hewani & nabati, sayuran kaya serat, buah segar, serta air putih.',
          'Kamu resmi menyandang lencana Ahli Gizi Seimbang! Sekarang menuju Health Clinic di sisi BARAT Explorer Camp untuk Misi 5.'
        ]
      );
    });
  }

  private handleLabSimulatorInteraction(): void {
    if (!this.saveData.completedMissions.includes('misi_2')) {
      if (!this.missionSystem.hasInspectedAllOrgans()) {
        const count = this.saveData.inspectedOrgans.length;
        this.uiManager.openDialogue('Meja Simulator Terkunci', [
          `Kamu baru memeriksa ${count} dari 7 stasiun organ pencernaan di laboratorium ini.`,
          'Dekati dan periksa ketujuh meja organ di sekeliling ruangan terlebih dahulu untuk membuka ujian Misi 2!'
        ]);
        return;
      }

      this.uiManager.openDialogue(
        'Meja Simulator — Ujian Misi 2',
        [
          'Hebat! Ketujuh organ pencernaan sudah kamu periksa.',
          'Sekarang selesaikan tantangan mencocokkan fungsi organ pencernaan untuk meraih lencana Detektif Organ Pencernaan!'
        ],
        () => {
          this.uiManager.openOrganFunctionMatchingChallenge(() => {
            this.missionSystem.completeMission2();
            this.uiManager.openDialogue('Misi 2 Tuntas!', [
              'Selamat! Kamu meraih lencana Detektif Organ Pencernaan.',
              'Sekarang Meja Simulator siap digunakan untuk menjalankan Misi 3: Simulasi Perjalanan Makanan. Tekan Interaksi [E] sekali lagi pada meja ini!'
            ]);
          });
        }
      );
      return;
    }

    if (!this.saveData.completedMissions.includes('misi_3')) {
      this.uiManager.openDialogue(
        'Misi 3: Simulasi Perjalanan Makanan',
        [
          'Selamat datang di Simulator Perjalanan Makanan!',
          'Bantu bolus makanan melewati seluruh tahapan pencernaan dari mulut hingga pembuangan akhir.'
        ],
        () => {
          this.uiManager.openFoodJourneySimulator(() => {
            this.missionSystem.completeMission3();
            this.uiManager.openDialogue('Misi 3 Tuntas! 🎉', [
              'Luar biasa! Kamu berhasil memandu seluruh perjalanan makanan dari mulut hingga anus.',
              'Sekarang berjalanlah menuju jembatan di sisi TIMUR Explorer Camp untuk memasuki Healthy Food Market (Misi 4)!'
            ]);
          });
        }
      );
      return;
    }

    this.uiManager.openFoodJourneySimulator(() => {
      this.uiManager.showToast('Simulasi selesai diulang dengan sempurna!');
    });
  }

  private handleProfessorDialogue(): void {
    if (this.saveData.completedMissions.includes('misi_5')) {
      this.uiManager.openDialogue('Profesor Sains', [
        `Selamat atas kelulusanmu di World 1 — Healthy Body Island, ${this.saveData.character}!`,
        'Semua lencana Bab 1 telah terkumpul dan World 2 — Breathing World kini sudah terbuka di Peta Dunia!'
      ]);
      return;
    }

    if (this.saveData.completedMissions.includes('misi_4')) {
      this.uiManager.openDialogue('Profesor Sains', [
        `Luar biasa, ${this.saveData.character}! Kini tinggal satu kawasan lagi di sisi BARAT Explorer Camp: Health Clinic & Knowledge Gate!`,
        'Temui Dokter Sehat di sana untuk menuntaskan Misi 5.'
      ]);
      return;
    }

    if (this.saveData.completedMissions.includes('misi_3')) {
      this.uiManager.openDialogue('Profesor Sains', [
        `Hebat sekali, ${this.saveData.character}! Sekarang berjalanlah ke arah TIMUR Explorer Camp menyeberangi jembatan kayu menuju Healthy Food Market bersama Ibu Gizi!`
      ]);
      return;
    }

    if (this.saveData.completedMissions.includes('misi_1')) {
      if (this.missionSystem.hasInspectedAllOrgans() && !this.saveData.completedMissions.includes('misi_2')) {
        this.uiManager.openDialogue(
          'Profesor Sains',
          [
            'Kamu sudah memeriksa ketujuh stasiun organ di Digestive Laboratory!',
            'Ayo kita uji pemahamanmu tentang fungsi masing-masing organ sekarang.'
          ],
          () => {
            this.uiManager.openOrganFunctionMatchingChallenge(() => {
              this.missionSystem.completeMission2();
              this.uiManager.openDialogue('Profesor Sains', [
                'Sempurna! Lencana Detektif Organ Pencernaan kini menjadi milikmu.',
                'Sekarang kembalilah ke Meja Simulator di tengah Digestive Laboratory untuk menjalankan Misi 3!'
              ]);
            });
          }
        );
        return;
      }

      this.uiManager.openDialogue('Profesor Sains', [
        `Selamat, ${this.saveData.character}! Gerbang utara di ujung jalan setapak sudah kubuka.`,
        'Berjalanlah ke utara melewati jembatan menuju Digestive Laboratory. Periksa ketujuh meja organ di sana untuk menyelesaikan Misi 2!'
      ]);
      return;
    }

    if (this.saveData.missionStep === 0) {
      this.uiManager.openDialogue(
        'Profesor Sains',
        [
          `Selamat datang di Healthy Body Island, ${this.saveData.character}! Aku Profesor Sains.`,
          'Seperti kendaraan yang memerlukan bahan bakar, tubuh manusia juga membutuhkan makanan bergizi untuk diubah menjadi energi.',
          'Sebelum kita masuk ke laboratorium, tolong ambilkan Jurnal Penjelajah di kotak kuning sebelah timur kamp dan pelajari urutan organ pencernaannya!'
        ],
        () => {
          this.missionSystem.advanceToStep(1);
          this.uiManager.updateHUD(this.saveData, this.missionSystem.getStatusView());
          this.persistProgress();
        }
      );
      return;
    }

    if (this.saveData.missionStep === 1) {
      this.uiManager.openDialogue('Profesor Sains', [
        'Kotak kuning Jurnal Penjelajah ada di sisi kanan (timur) area kamp.',
        'Gunakan WASD / Joystick untuk berjalan, Shift / tombol Lari untuk berlari, dan tekan E / tombol Interaksi untuk mengambilnya!'
      ]);
      return;
    }

    if (this.saveData.missionStep === 2) {
      this.uiManager.openDialogue(
        'Profesor Sains',
        [
          'Bagus! Jurnal Penjelajah sudah di tanganmu.',
          'Sekarang mari kita uji pemahamanmu: bagaimana urutan perjalanan makanan dari awal masuk hingga sisa pencernaan dikeluarkan?'
        ],
        () => {
          this.uiManager.openOrganSequenceChallenge(() => {
            this.missionSystem.completeMission1();
            this.campWorld.unlockLabGate();
            this.uiManager.openDialogue('Profesor Sains', [
              'Luar biasa tepat! Urutannya adalah Mulut → Kerongkongan → Lambung → Usus Halus → Usus Besar → Rektum → Anus.',
              'Kamu resmi menyandang lencana Penjelajah Muda Sains! Gerbang utara menuju Digestive Laboratory kini telah TERBUKA untuk Misi 2!'
            ]);
          });
        }
      );
    }
  }

  private applyGraphicsQuality(quality: GraphicsQuality): void {
    if (quality === 'low') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
    } else if (quality === 'medium') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.dirLight.shadow.mapSize.set(1024, 1024);
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
      this.dirLight.shadow.mapSize.set(2048, 2048);
    }
  }

  private async persistProgress(notify = false): Promise<void> {
    if (this.player) {
      this.saveData.position = {
        x: Number(this.player.group.position.x.toFixed(2)),
        y: Number(this.player.group.position.y.toFixed(2)),
        z: Number(this.player.group.position.z.toFixed(2))
      };
    }
    await this.saveManager.writeSave(this.saveData);
    this.uiManager.syncSaveOnMenu(this.saveData);
    if (notify) {
      this.uiManager.showToast('Progres permainan tersimpan di IndexedDB!');
    }
  }

  private animate = (): void => {
    requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);

    if (this.isPlaying && this.player) {
      const moveDir = this.inputManager.getMovementVector(this.cameraController);
      const allColliders =
        this.currentWorldId === 1
          ? [
              ...this.campWorld.colliders,
              ...this.labArea.colliders,
              ...this.marketArea.colliders,
              ...this.clinicArea.colliders
            ]
          : this.breathingWorld.colliders;

      this.player.update(
        dt,
        moveDir,
        this.inputManager.isRunning,
        allColliders,
        this.campWorld.islandRadius,
        this.currentWorldId
      );
      this.cameraController.update(dt, this.player.group.position);
      this.campWorld.professor.update(dt, this.player.group.position);
      this.labArea.update(dt);
      this.marketArea.update(dt);
      this.clinicArea.update(dt);
      if (this.currentWorldId === 2) {
        this.breathingWorld.update(dt);
      }

      const near = this.interactionSystem.update(this.player.group.position);
      this.uiManager.setInteractionPrompt(near ? near.promptText : null);

      this.autoSaveTimer += dt;
      if (this.autoSaveTimer >= 15) {
        this.autoSaveTimer = 0;
        this.persistProgress(false);
      }
    } else {
      const t = performance.now() * 0.00025;
      this.camera.position.set(Math.sin(t) * 38, 18, Math.cos(t) * 38 - 8);
      this.camera.lookAt(0, 1.5, -8);
    }

    this.renderer.render(this.scene, this.camera);
  };
}