import {
  BADGES_CATALOG,
  DIGESTIVE_ORGANS_DETAIL,
  DIGESTIVE_ORGANS_ORDER,
  FOOD_JOURNEY_SIMULATION_STEPS,
  ISI_PIRINGKU_OPTIONS,
  KNOWLEDGE_GATE_QUIZ,
  SIX_WORLDS_DATA
} from '../data/bab1Data';
import { CharacterId, GraphicsQuality, SaveData } from '../types/game';
import { MissionStatusView } from '../systems/MissionSystem';

export class UIManager {
  private selectedChar: CharacterId = 'Firza';
  private dialogueQueue: string[] = [];
  private dialogueIndex = 0;
  private onDialogueFinished?: () => void;
  private isWorld2Unlocked = false;

  public onStartNewGame?: (char: CharacterId, playerName: string) => void;
  public onContinueGame?: () => void;
  public onQualityChange?: (q: GraphicsQuality) => void;
  public onSensitivityChange?: (val: number) => void;
  public onSaveManual?: () => void;
  public onResetSave?: () => void;
  public onSelectWorld?: (worldId: 1 | 2) => void;

  constructor() {
    this.bindMenuEvents();
  }

  private bindMenuEvents(): void {
    const charCards = document.querySelectorAll('.char-card');
    const nameInput = document.getElementById('input-player-name') as HTMLInputElement | null;

    const updateCardNames = () => {
      const typed = nameInput?.value.trim() || '';
      const firzaTitle = document.getElementById('card-name-Firza');
      const fioTitle = document.getElementById('card-name-Fio');
      if (firzaTitle) firzaTitle.textContent = this.selectedChar === 'Firza' && typed ? typed : 'Firza';
      if (fioTitle) fioTitle.textContent = this.selectedChar === 'Fio' && typed ? typed : 'Fio';
    };

    nameInput?.addEventListener('input', updateCardNames);

    charCards.forEach((card) => {
      card.addEventListener('click', () => {
        charCards.forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
        this.selectedChar = (card.getAttribute('data-char') as CharacterId) || 'Firza';
        updateCardNames();
      });
    });

    document.getElementById('btn-start')?.addEventListener('click', () => {
      this.openModal('modal-character');
    });

    document.getElementById('btn-char-select')?.addEventListener('click', () => {
      this.openModal('modal-character');
    });

    document.getElementById('btn-confirm-char')?.addEventListener('click', () => {
      this.closeAllModals();
      const nameInput = document.getElementById('input-player-name') as HTMLInputElement | null;
      const customName = nameInput?.value.trim() || this.selectedChar;
      this.onStartNewGame?.(this.selectedChar, customName);
    });

    document.getElementById('btn-continue')?.addEventListener('click', () => {
      this.closeAllModals();
      this.onContinueGame?.();
    });

    document.getElementById('btn-world-map')?.addEventListener('click', () => {
      this.renderWorldMap();
      this.openModal('modal-world-map');
    });

    document.getElementById('btn-hud-map')?.addEventListener('click', () => {
      this.renderWorldMap();
      this.openModal('modal-world-map');
    });

    document.getElementById('btn-badges')?.addEventListener('click', () => {
      this.openModal('modal-badges');
    });

    document.getElementById('btn-settings')?.addEventListener('click', () => {
      this.openModal('modal-settings');
    });

    document.getElementById('btn-about')?.addEventListener('click', () => {
      this.openModal('modal-about');
    });

    document.querySelectorAll('.btn-close-modal').forEach((btn) => {
      btn.addEventListener('click', () => this.closeAllModals());
    });

    document.getElementById('select-quality')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value as GraphicsQuality;
      this.onQualityChange?.(val);
    });

    document.getElementById('range-sensitivity')?.addEventListener('input', (e) => {
      const val = parseFloat((e.target as HTMLInputElement).value);
      this.onSensitivityChange?.(val);
    });

    document.getElementById('btn-reset-save')?.addEventListener('click', () => {
      this.onResetSave?.();
    });

    document.getElementById('btn-hud-pause')?.addEventListener('click', () => {
      this.openModal('pause-menu');
    });
    document.getElementById('btn-resume')?.addEventListener('click', () => {
      this.closeAllModals();
    });
    document.getElementById('btn-save-now')?.addEventListener('click', () => {
      this.onSaveManual?.();
    });
    document.getElementById('btn-back-main')?.addEventListener('click', () => {
      this.closeAllModals();
      this.showMainMenu();
    });

    document.getElementById('btn-dialogue-next')?.addEventListener('click', () => {
      this.nextDialoguePage();
    });
    document.getElementById('btn-close-dialogue')?.addEventListener('click', () => {
      this.hideDialogue();
    });
  }

  public syncSaveOnMenu(save: SaveData | null): void {
    const continueBtn = document.getElementById('btn-continue') as HTMLButtonElement;
    const preview = document.getElementById('save-preview')!;
    if (save) {
      continueBtn.disabled = false;
      preview.classList.remove('hidden');
      preview.innerHTML = `Progres Tersimpan: <strong>${save.playerName?.trim() || save.character}</strong> • Level ${save.level} • ${save.xp} XP • 🪙 ${save.coins}`;
      this.selectedChar = save.character;
      this.isWorld2Unlocked = Boolean(save.world2Unlocked);
      (document.getElementById('select-quality') as HTMLSelectElement).value = save.settings.quality;
      (document.getElementById('range-sensitivity') as HTMLInputElement).value = String(save.settings.cameraSensitivity);
    } else {
      continueBtn.disabled = true;
      preview.classList.add('hidden');
      this.isWorld2Unlocked = false;
    }
    this.renderBadges(save?.badges || []);
  }

  private renderWorldMap(): void {
    const container = document.getElementById('world-list')!;
    container.innerHTML = SIX_WORLDS_DATA.map((w) => {
      const unlocked = w.unlocked || (w.id === 2 && this.isWorld2Unlocked);
      return `
        <div class="world-item ${unlocked ? 'unlocked' : 'locked'}" data-world-id="${w.id}" style="${unlocked ? 'cursor:pointer;' : ''}">
          <strong>${unlocked ? '🟢' : '🔒'} ${w.title}</strong>
          <p style="font-size:12px; margin-top:4px; color:#334155;">${w.subtitle}</p>
        </div>
      `;
    }).join('');

    container.querySelectorAll<HTMLElement>('.world-item.unlocked').forEach((el) => {
      el.addEventListener('click', () => {
        const id = Number(el.dataset.worldId) as 1 | 2;
        this.closeAllModals();
        this.onSelectWorld?.(id);
      });
    });
  }

  public renderBadges(earnedIds: string[]): void {
    const container = document.getElementById('badge-list')!;
    container.innerHTML = BADGES_CATALOG.map((b) => {
      const earned = earnedIds.includes(b.id);
      return `
        <div class="badge-item ${earned ? 'earned' : ''}">
          <strong>${earned ? '🏅' : '⬜'} ${b.title}</strong>
          <p style="font-size:12px; margin-top:4px; color:#475569;">${b.desc}</p>
        </div>
      `;
    }).join('');
  }

  public showMainMenu(): void {
    document.getElementById('main-menu')?.classList.remove('hidden');
    document.getElementById('game-hud')?.classList.add('hidden');
    this.hideDialogue();
  }

  public showGameHUD(): void {
    document.getElementById('main-menu')?.classList.add('hidden');
    document.getElementById('game-hud')?.classList.remove('hidden');
  }

  public updateHUD(save: SaveData, missionView: MissionStatusView): void {
    document.getElementById('hud-char-name')!.textContent = save.playerName?.trim() || save.character;
    document.getElementById('hud-level')!.textContent = String(save.level);
    document.getElementById('hud-coins')!.textContent = String(save.coins);
    document.getElementById('hud-stars')!.textContent = String(save.stars);
    document.getElementById('hud-xp')!.textContent = String(save.xp);
    this.isWorld2Unlocked = Boolean(save.world2Unlocked);

    const xpInLevel = save.xp % 100;
    (document.getElementById('hud-xp-fill') as HTMLElement).style.width = `${xpInLevel}%`;

    document.getElementById('hud-mission-title')!.textContent = missionView.title;
    document.getElementById('hud-mission-step')!.textContent = missionView.stepDescription;
  }

  public setInteractionPrompt(text: string | null): void {
    const el = document.getElementById('interaction-prompt')!;
    if (text) {
      el.classList.remove('hidden');
      document.getElementById('prompt-text')!.textContent = text;
    } else {
      el.classList.add('hidden');
    }
  }

  public openDialogue(speaker: string, lines: string[], onComplete?: () => void): void {
    this.dialogueQueue = lines;
    this.dialogueIndex = 0;
    this.onDialogueFinished = onComplete;

    document.getElementById('dialogue-speaker')!.textContent = speaker;
    document.getElementById('dialogue-interactive-area')!.classList.add('hidden');
    document.getElementById('dialogue-footer')!.classList.remove('hidden');
    document.getElementById('dialogue-panel')!.classList.remove('hidden');

    this.renderCurrentDialogueLine();
  }

  private renderCurrentDialogueLine(): void {
    document.getElementById('dialogue-body')!.textContent = this.dialogueQueue[this.dialogueIndex];
    const nextBtn = document.getElementById('btn-dialogue-next')!;
    nextBtn.textContent =
      this.dialogueIndex < this.dialogueQueue.length - 1 ? 'Lanjut ▶' : 'Selesai ✔';
  }

  private nextDialoguePage(): void {
    if (this.dialogueIndex < this.dialogueQueue.length - 1) {
      this.dialogueIndex++;
      this.renderCurrentDialogueLine();
    } else {
      const cb = this.onDialogueFinished;
      this.hideDialogue();
      cb?.();
    }
  }

  public openOrganSequenceChallenge(onSuccess: () => void): void {
    const panel = document.getElementById('dialogue-panel')!;
    const area = document.getElementById('dialogue-interactive-area')!;
    const footer = document.getElementById('dialogue-footer')!;

    document.getElementById('dialogue-speaker')!.textContent = 'Profesor Sains — Tantangan Misi 1';
    document.getElementById('dialogue-body')!.textContent =
      'Susun urutan 7 organ pencernaan manusia mulai dari pintu masuk makanan hingga pembuangan akhir sesuai buku IPAS!';

    footer.classList.add('hidden');
    area.classList.remove('hidden');
    panel.classList.remove('hidden');

    const shuffled = [...DIGESTIVE_ORGANS_ORDER].sort(() => Math.random() - 0.5);
    const chosen: string[] = [];

    const renderChallenge = (feedback = '', isError = false) => {
      area.innerHTML = `
        <div style="font-size:12px; font-weight:700; color:#0369a1;">Urutan Pilihanmu (${chosen.length}/7):</div>
        <div class="order-slots">
          ${chosen.map((item, idx) => `<button class="chip-btn selected-slot" data-remove="${idx}">${idx + 1}. ${item} ✕</button>`).join('') || '<span style="font-size:12px;color:#64748b;">Klik nama organ di bawah secara berurutan...</span>'}
        </div>
        <div style="font-size:12px; font-weight:700; color:#334155; margin-top:10px;">Daftar Organ Pencernaan:</div>
        <div class="order-pool">
          ${shuffled
            .filter((o) => !chosen.includes(o))
            .map((o) => `<button class="chip-btn" data-add="${o}">${o}</button>`)
            .join('')}
        </div>
        ${feedback ? `<div class="feedback-msg" style="color:${isError ? '#dc2626' : '#16a34a'}">${feedback}</div>` : ''}
        <div style="margin-top:10px; display:flex; gap:8px; justify-content:flex-end;">
          <button id="btn-reset-order" class="btn btn-neutral" style="padding:8px 12px; font-size:13px;">Ulangi</button>
          <button id="btn-check-order" class="btn btn-primary" style="padding:8px 14px; font-size:13px;">Periksa Urutan</button>
        </div>
      `;

      area.querySelectorAll('[data-add]').forEach((btn) => {
        btn.addEventListener('click', () => {
          chosen.push(btn.getAttribute('data-add')!);
          renderChallenge();
        });
      });

      area.querySelectorAll('[data-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          chosen.splice(Number(btn.getAttribute('data-remove')), 1);
          renderChallenge();
        });
      });

      document.getElementById('btn-reset-order')?.addEventListener('click', () => {
        chosen.length = 0;
        renderChallenge();
      });

      document.getElementById('btn-check-order')?.addEventListener('click', () => {
        if (chosen.length < 7) {
          renderChallenge('Petunjuk: Pilih ketujuh organ pencernaan terlebih dahulu!', true);
          return;
        }
        const isCorrect = chosen.every((val, i) => val === DIGESTIVE_ORGANS_ORDER[i]);
        if (isCorrect) {
          this.hideDialogue();
          onSuccess();
        } else {
          renderChallenge(
            'Belum tepat! Petunjuk: Mulut → Kerongkongan → Lambung → Usus Halus → Usus Besar → Rektum → Anus.',
            true
          );
        }
      });
    };

    renderChallenge();
  }

  public openOrganFunctionMatchingChallenge(onSuccess: () => void): void {
    const panel = document.getElementById('dialogue-panel')!;
    const area = document.getElementById('dialogue-interactive-area')!;
    const footer = document.getElementById('dialogue-footer')!;

    document.getElementById('dialogue-speaker')!.textContent = 'Ujian Misi 2 — Pencocokan Fungsi Organ';
    document.getElementById('dialogue-body')!.textContent =
      'Cocokkan setiap fungsi pencernaan di bawah ini dengan nama organ yang tepat!';

    footer.classList.add('hidden');
    area.classList.remove('hidden');
    panel.classList.remove('hidden');

    const targets = [
      DIGESTIVE_ORGANS_DETAIL[0],
      DIGESTIVE_ORGANS_DETAIL[2],
      DIGESTIVE_ORGANS_DETAIL[3],
      DIGESTIVE_ORGANS_DETAIL[4]
    ];

    const renderMatch = (feedback = '', isError = false) => {
      area.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${targets
            .map(
              (item, idx) => `
            <div style="background:#fff; padding:8px 10px; border-radius:10px; border:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="font-size:12px; color:#1e293b; flex:1; min-width:200px;"><strong>Fungsi ${idx + 1}:</strong> ${item.shortRole}</span>
              <select class="match-select" data-expected="${item.id}" style="padding:6px 8px; border-radius:8px; border:2px solid #0284c7; font-weight:700; font-size:12px;">
                <option value="">-- Pilih Organ --</option>
                ${DIGESTIVE_ORGANS_DETAIL.map((o) => `<option value="${o.id}">${o.name}</option>`).join('')}
              </select>
            </div>
          `
            )
            .join('')}
        </div>
        ${feedback ? `<div class="feedback-msg" style="color:${isError ? '#dc2626' : '#16a34a'}">${feedback}</div>` : ''}
        <div style="margin-top:10px; display:flex; justify-content:flex-end;">
          <button id="btn-check-match" class="btn btn-primary" style="padding:8px 16px; font-size:13px;">Verifikasi Jawaban</button>
        </div>
      `;

      document.getElementById('btn-check-match')?.addEventListener('click', () => {
        const selects = Array.from(area.querySelectorAll('.match-select')) as HTMLSelectElement[];
        if (selects.some((s) => !s.value)) {
          renderMatch('Petunjuk: Pilih semua pasangan organ terlebih dahulu!', true);
          return;
        }
        const allRight = selects.every((s) => s.value === s.getAttribute('data-expected'));
        if (allRight) {
          this.hideDialogue();
          onSuccess();
        } else {
          renderMatch(
            'Masih ada pasangan yang tertukar! Ingat: Mulut (enzim air liur), Lambung (asam HCl), Usus Halus (serap sari makanan), Usus Besar (serap air).',
            true
          );
        }
      });
    };

    renderMatch();
  }

  public openFoodJourneySimulator(onSuccess: () => void): void {
    const panel = document.getElementById('dialogue-panel')!;
    const area = document.getElementById('dialogue-interactive-area')!;
    const footer = document.getElementById('dialogue-footer')!;

    footer.classList.add('hidden');
    area.classList.remove('hidden');
    panel.classList.remove('hidden');

    let stepIdx = 0;

    const renderStep = (feedback = '', isError = false) => {
      const step = FOOD_JOURNEY_SIMULATION_STEPS[stepIdx];
      document.getElementById('dialogue-speaker')!.textContent =
        `Simulator Pencernaan (${stepIdx + 1}/${FOOD_JOURNEY_SIMULATION_STEPS.length})`;
      document.getElementById('dialogue-body')!.textContent = `${step.stageTitle}: ${step.prompt}`;

      area.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${step.choices
            .map(
              (choice, idx) => `
            <button class="chip-btn sim-choice-btn" data-idx="${idx}" style="text-align:left; padding:10px 12px; line-height:1.4;">
              ${String.fromCharCode(65 + idx)}. ${choice}
            </button>
          `
            )
            .join('')}
        </div>
        ${feedback ? `<div class="feedback-msg" style="color:${isError ? '#dc2626' : '#16a34a'}">${feedback}</div>` : ''}
      `;

      area.querySelectorAll('.sim-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = Number(btn.getAttribute('data-idx'));
          if (picked === step.correctIndex) {
            if (stepIdx < FOOD_JOURNEY_SIMULATION_STEPS.length - 1) {
              stepIdx++;
              renderStep(step.explanation, false);
            } else {
              this.hideDialogue();
              onSuccess();
            }
          } else {
            renderStep('Kurang tepat! Coba ingat kembali fungsi organ pada tahap perjalanan makanan ini.', true);
          }
        });
      });
    };

    renderStep();
  }

  public openIsiPiringkuChallenge(onSuccess: () => void): void {
    const panel = document.getElementById('dialogue-panel')!;
    const area = document.getElementById('dialogue-interactive-area')!;
    const footer = document.getElementById('dialogue-footer')!;

    document.getElementById('dialogue-speaker')!.textContent = 'Misi 4 — Susun Menu "Isi Piringku"';
    document.getElementById('dialogue-body')!.textContent =
      'Pilih kombinasi makanan dan minuman bergizi seimbang untuk 1 kali makan siang sesuai pedoman Isi Piringku!';

    footer.classList.add('hidden');
    area.classList.remove('hidden');
    panel.classList.remove('hidden');

    const rows = [
      { key: 'staple', label: '1. Makanan Pokok (Karbohidrat)', opts: ISI_PIRINGKU_OPTIONS.staple },
      { key: 'protein', label: '2. Lauk-Pauk (Protein)', opts: ISI_PIRINGKU_OPTIONS.protein },
      { key: 'veggie', label: '3. Sayur-Mayur (Serat & Vitamin)', opts: ISI_PIRINGKU_OPTIONS.veggie },
      { key: 'fruit', label: '4. Buah & Minuman Sehat', opts: ISI_PIRINGKU_OPTIONS.fruitAndDrink }
    ];

    const renderBuilder = (feedback = '', isError = false) => {
      area.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${rows
            .map(
              (r) => `
            <div style="background:#fff; padding:8px 10px; border-radius:10px; border:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="font-size:12px; font-weight:700; color:#1e293b;">${r.label}:</span>
              <select class="plate-select" style="padding:6px 8px; border-radius:8px; border:2px solid #10b981; font-weight:700; font-size:12px; max-width:270px;">
                <option value="">-- Pilih Menu --</option>
                ${r.opts.map((o) => `<option value="${o.healthy ? 'ok' : 'bad'}">${o.label}</option>`).join('')}
              </select>
            </div>
          `
            )
            .join('')}
        </div>
        ${feedback ? `<div class="feedback-msg" style="color:${isError ? '#dc2626' : '#16a34a'}">${feedback}</div>` : ''}
        <div style="margin-top:10px; display:flex; justify-content:flex-end;">
          <button id="btn-serve-plate" class="btn btn-primary" style="padding:8px 16px; font-size:13px;">Sajikan Isi Piringku</button>
        </div>
      `;

      document.getElementById('btn-serve-plate')?.addEventListener('click', () => {
        const selects = Array.from(area.querySelectorAll('.plate-select')) as HTMLSelectElement[];
        if (selects.some((s) => !s.value)) {
          renderBuilder('Petunjuk: Lengkapi keempat komponen Isi Piringku terlebih dahulu!', true);
          return;
        }
        const allHealthy = selects.every((s) => s.value === 'ok');
        if (allHealthy) {
          this.hideDialogue();
          onSuccess();
        } else {
          renderBuilder(
            'Menu belum seimbang! Pastikan ada karbohidrat sehat, lauk berprotein, sayur segar, buah, serta air putih.',
            true
          );
        }
      });
    };

    renderBuilder();
  }

  /**
   * Ujian Akhir Bab 1 di Knowledge Gate (5 Soal Evaluasi)
   */
  public openKnowledgeGateExam(onSuccess: () => void): void {
    const panel = document.getElementById('dialogue-panel')!;
    const area = document.getElementById('dialogue-interactive-area')!;
    const footer = document.getElementById('dialogue-footer')!;

    footer.classList.add('hidden');
    area.classList.remove('hidden');
    panel.classList.remove('hidden');

    let qIdx = 0;

    const renderQuestion = (feedback = '', isError = false) => {
      const item = KNOWLEDGE_GATE_QUIZ[qIdx];
      document.getElementById('dialogue-speaker')!.textContent =
        `Knowledge Gate Bab 1 — Soal ${qIdx + 1}/${KNOWLEDGE_GATE_QUIZ.length}`;
      document.getElementById('dialogue-body')!.textContent = item.question;

      area.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${item.choices
            .map(
              (choice, idx) => `
            <button class="chip-btn gate-choice-btn" data-idx="${idx}" style="text-align:left; padding:10px 12px; line-height:1.4;">
              ${String.fromCharCode(65 + idx)}. ${choice}
            </button>
          `
            )
            .join('')}
        </div>
        ${feedback ? `<div class="feedback-msg" style="color:${isError ? '#dc2626' : '#16a34a'}">${feedback}</div>` : ''}
      `;

      area.querySelectorAll('.gate-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = Number(btn.getAttribute('data-idx'));
          if (picked === item.correctIndex) {
            if (qIdx < KNOWLEDGE_GATE_QUIZ.length - 1) {
              qIdx++;
              renderQuestion('Jawaban tepat! Lanjut ke soal berikutnya.', false);
            } else {
              this.hideDialogue();
              onSuccess();
            }
          } else {
            renderQuestion('Belum tepat! Coba ingat kembali materi Bab 1 IPAS yang sudah kamu pelajari.', true);
          }
        });
      });
    };

    renderQuestion();
  }

  public hideDialogue(): void {
    document.getElementById('dialogue-panel')?.classList.add('hidden');
  }

  public openModal(id: string): void {
    this.closeAllModals();
    document.getElementById(id)?.classList.remove('hidden');
  }

  public closeAllModals(): void {
    document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
  }

  public showToast(msg: string): void {
    const toast = document.getElementById('toast-notification')!;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
  }
}