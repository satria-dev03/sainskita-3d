import * as THREE from 'three';
import { ColliderBox, InteractableObject } from '../types/game';

export class BreathingWorld {
  public readonly group = new THREE.Group();
  public readonly colliders: ColliderBox[] = [];
  public readonly interactables: InteractableObject[] = [];

  private leftLungMesh!: THREE.Mesh;
  private rightLungMesh!: THREE.Mesh;
  private diaphragmMesh!: THREE.Mesh;
  private breathTime = 0;

  constructor() {
    this.buildMainOxygenIsland();
    this.buildNorthLungLab();
    this.buildWestAirClinic();
  }

  private mat(color: number, roughness = 0.75): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
  }

  private buildMainOxygenIsland(): void {
    // Daratan utama World 2 (nuansa padang rumput segar & langit cerah oksigen)
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(28, 30, 2, 48),
      this.mat(0x34d399, 0.85)
    );
    ground.position.y = -1;
    ground.receiveShadow = true;
    this.group.add(ground);

    // Pantai pasir melingkar
    const beach = new THREE.Mesh(
      new THREE.CylinderGeometry(30.5, 32, 1.6, 48),
      this.mat(0xfde68a, 0.9)
    );
    beach.position.y = -1.2;
    this.group.add(beach);

    // Lautan biru jernih
    const ocean = new THREE.Mesh(
      new THREE.CircleGeometry(220, 48),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -1.7;
    this.group.add(ocean);

    // Monumen Kincir Angin Oksigen di tengah Oxygen Basecamp
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.4, 6.5, 12),
      this.mat(0xf8fafc)
    );
    tower.position.set(-6, 3.25, -4);
    tower.castShadow = true;
    this.group.add(tower);
    this.colliders.push({ minX: -7.5, maxX: -4.5, minZ: -5.5, maxZ: -2.5, label: 'Menara Angin' });

    // NPC Pemandu World 2: Dr. Aero (Spesialis Pernapasan)
    const npcGroup = new THREE.Group();
    npcGroup.position.set(3.2, 0, -4.5);

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.7, 8, 14), this.mat(0xffffff));
    body.position.y = 0.85;
    body.castShadow = true;

    const coatAccent = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.5, 14), this.mat(0x0284c7));
    coatAccent.position.y = 0.65;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 16), this.mat(0xfcd5b5));
    head.position.y = 1.65;
    head.castShadow = true;

    const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.08), this.mat(0x1e293b));
    glasses.position.set(0, 1.68, 0.31);

    npcGroup.add(body, coatAccent, head, glasses);
    this.group.add(npcGroup);

    this.interactables.push({
      id: 'npc_dr_aero',
      name: 'Dr. Aero (Pemandu World 2)',
      type: 'npc',
      position: new THREE.Vector3(3.2, 0, -4.5),
      radius: 3.0,
      promptText: 'Bicara dengan Dr. Aero'
    });

    // Papan Informasi Pernapasan
    const boardGroup = new THREE.Group();
    boardGroup.position.set(-3.2, 0, -4.5);
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 0.18), this.mat(0x0369a1));
    board.position.y = 1.6;
    board.castShadow = true;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 8), this.mat(0x78350f));
    post.position.y = 0.8;
    boardGroup.add(board, post);
    this.group.add(boardGroup);

    this.interactables.push({
      id: 'board_breathing',
      name: 'Papan Materi Pernapasan',
      type: 'board',
      position: new THREE.Vector3(-3.2, 0, -4.5),
      radius: 3.0,
      promptText: 'Baca Papan Materi Pernapasan'
    });

    // Portal Kembali ke World 1 (Healthy Body Island)
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0, 12);
    const portalArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.24, 10, 24, Math.PI),
      this.mat(0xf59e0b)
    );
    portalArch.position.y = 2.1;
    const portalGlow = new THREE.Mesh(
      new THREE.CircleGeometry(1.9, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    portalGlow.position.y = 2.0;
    portalGroup.add(portalArch, portalGlow);
    this.group.add(portalGroup);

    this.interactables.push({
      id: 'portal_back_world1',
      name: 'Portal Kembali ke World 1',
      type: 'gate',
      position: new THREE.Vector3(0, 0, 12),
      radius: 3.2,
      promptText: 'Kembali ke World 1 (Pencernaan)'
    });
  }

  private buildNorthLungLab(): void {
    // Jembatan Utara menuju Laboratorium Paru-Paru (Z: -25 s/d -35)
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.4, 12), this.mat(0xfef3c7));
    bridge.position.set(0, -0.1, -30);
    bridge.receiveShadow = true;
    this.group.add(bridge);

    // Platform Laboratorium Pernapasan (Z: -35 s/d -62)
    const labPlatform = new THREE.Mesh(new THREE.BoxGeometry(34, 1.4, 28), this.mat(0xe0f2fe));
    labPlatform.position.set(0, -0.7, -48);
    labPlatform.receiveShadow = true;
    this.group.add(labPlatform);

    // --- MODEL 3D PARU-PARU & DIAFRAGMA BERANIMASI DI TENGAH LAB ---
    const lungStatueGroup = new THREE.Group();
    lungStatueGroup.position.set(0, 3.2, -52);

    // Trakea & Bronkus
    const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 2.4, 14), this.mat(0xfda4af));
    trachea.position.y = 2.0;
    lungStatueGroup.add(trachea);

    // Paru-Paru Kiri & Kanan (akan mengembang & mengempis di update)
    const lungGeo = new THREE.CapsuleGeometry(0.95, 1.6, 10, 18);
    this.leftLungMesh = new THREE.Mesh(lungGeo, this.mat(0xfb7185, 0.5));
    this.leftLungMesh.position.set(-1.15, 0.3, 0);
    this.leftLungMesh.rotation.z = 0.14;
    this.leftLungMesh.castShadow = true;

    this.rightLungMesh = new THREE.Mesh(lungGeo, this.mat(0xfb7185, 0.5));
    this.rightLungMesh.position.set(1.15, 0.3, 0);
    this.rightLungMesh.rotation.z = -0.14;
    this.rightLungMesh.castShadow = true;

    // Otot Diafragma di bawah paru-paru
    this.diaphragmMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
      this.mat(0xe11d48)
    );
    this.diaphragmMesh.position.set(0, -1.5, 0);

    lungStatueGroup.add(this.leftLungMesh, this.rightLungMesh, this.diaphragmMesh);
    this.group.add(lungStatueGroup);

    // 4 Stasiun Organ Pernapasan + 1 Simulator Diafragma
    const stations = [
      { id: 'hidung', name: '1. Rongga Hidung', x: -11, z: -42, color: 0x38bdf8 },
      { id: 'trakea', name: '2. Faring, Laring & Trakea', x: -11, z: -53, color: 0x0ea5e9 },
      { id: 'bronkus', name: '3. Bronkus & Bronkiolus', x: 11, z: -42, color: 0xf43f5e },
      { id: 'alveolus', name: '4. Alveolus (Pertukaran O2-CO2)', x: 11, z: -53, color: 0xe11d48 }
    ];

    stations.forEach((st) => {
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 1.1, 16), this.mat(st.color));
      pedestal.position.set(st.x, 0.55, st.z);
      pedestal.castShadow = true;

      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 1), this.mat(0xffffff));
      orb.position.set(st.x, 1.8, st.z);
      this.group.add(pedestal, orb);

      this.interactables.push({
        id: `resp_organ_${st.id}`,
        name: st.name,
        type: 'organ',
        position: new THREE.Vector3(st.x, 0, st.z),
        radius: 3.0,
        promptText: `Pelajari ${st.name}`
      });
    });

    // Simulator Mekanisme Napas di depan Patung Paru-Paru
    const simConsole = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.2), this.mat(0x0284c7));
    simConsole.position.set(0, 0.6, -45);
    this.group.add(simConsole);

    this.interactables.push({
      id: 'sim_breathing_mechanism',
      name: 'Simulator Inspirasi & Ekspirasi',
      type: 'simulator',
      position: new THREE.Vector3(0, 0, -45),
      radius: 3.2,
      promptText: 'Uji Simulasi Tarik & Embus Napas'
    });
  }

  private buildWestAirClinic(): void {
    // Jembatan Barat menuju Klinik Udara Bersih & Kuis Bab 2 (X: -28 s/d -39)
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 4.4), this.mat(0xfef3c7));
    bridge.position.set(-33.5, -0.1, 0);
    bridge.receiveShadow = true;
    this.group.add(bridge);

    // Platform Klinik Udara Bersih (X: -39 s/d -66)
    const clinicPlatform = new THREE.Mesh(new THREE.BoxGeometry(28, 1.4, 28), this.mat(0xf0fdf4));
    clinicPlatform.position.set(-52, -0.7, 0);
    clinicPlatform.receiveShadow = true;
    this.group.add(clinicPlatform);

    const cases = [
      { id: 'asma', name: 'Kasus 1: Asma', x: -46, z: -8, color: 0xf59e0b },
      { id: 'ispa_flu', name: 'Kasus 2: Influenza & ISPA', x: -56, z: -8, color: 0x10b981 },
      { id: 'bahaya_asap', name: 'Kasus 3: Bahaya Asap Rokok', x: -46, z: 8, color: 0xef4444 }
    ];

    cases.forEach((c) => {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 1.8), this.mat(c.color));
      stand.position.set(c.x, 0.65, c.z);
      stand.castShadow = true;
      this.group.add(stand);

      this.interactables.push({
        id: `resp_clinic_${c.id}`,
        name: c.name,
        type: 'clinic_case',
        position: new THREE.Vector3(c.x, 0, c.z),
        radius: 3.0,
        promptText: `Periksa ${c.name}`
      });
    });

    // Gerbang Kuis Akhir Bab 2 (Breathing Knowledge Gate)
    const gateArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.26, 10, 24, Math.PI),
      this.mat(0x10b981)
    );
    gateArch.rotation.y = Math.PI / 2;
    gateArch.position.set(-60, 2.3, 0);
    this.group.add(gateArch);

    this.interactables.push({
      id: 'gate_quiz_bab2',
      name: 'Gerbang Ujian Bab 2 (Breathing Gate)',
      type: 'gate',
      position: new THREE.Vector3(-60, 0, 0),
      radius: 3.4,
      promptText: 'Mulai Kuis Evaluasi Bab 2'
    });
  }

  public update(dt: number): void {
    // Animasi siklus tarik napas (inspirasi) & embus napas (ekspirasi) pada model paru-paru 3D
    this.breathTime += dt * 1.8;
    const inhaleFactor = (Math.sin(this.breathTime) + 1) * 0.5; // 0 (ekspirasi) .. 1 (inspirasi)

    const scaleXZ = 0.92 + inhaleFactor * 0.24;
    const scaleY = 0.94 + inhaleFactor * 0.16;
    if (this.leftLungMesh && this.rightLungMesh) {
      this.leftLungMesh.scale.set(scaleXZ, scaleY, scaleXZ);
      this.rightLungMesh.scale.set(scaleXZ, scaleY, scaleXZ);
    }
    if (this.diaphragmMesh) {
      // Diafragma mendatar ke bawah saat inspirasi, melengkung ke atas saat ekspirasi
      this.diaphragmMesh.position.y = -1.35 - inhaleFactor * 0.35;
      this.diaphragmMesh.scale.y = 1.0 - inhaleFactor * 0.45;
    }
  }
}