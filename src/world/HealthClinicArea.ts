import * as THREE from 'three';
import { CLINIC_CASES_DETAIL } from '../data/bab1Data';
import { ColliderBox, InteractableObject } from '../types/game';

export class HealthClinicArea {
  public readonly group = new THREE.Group();
  public readonly colliders: ColliderBox[] = [];
  public readonly interactables: InteractableObject[] = [];
  private doctorMarker: THREE.Mesh;
  private gatePortal: THREE.Mesh;
  private time = 0;

  constructor() {
    this.buildClinicPlatform();
    this.buildCaseBoards();
    this.doctorMarker = this.buildDoctorNPC();
    this.gatePortal = this.buildKnowledgeGate();
  }

  private mat(color: number, emissive = 0x000000): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color,
      emissive,
      flatShading: true,
      roughness: 0.7
    });
  }

  private addBoxCollider(cx: number, cz: number, w: number, d: number, label?: string): void {
    this.colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      label
    });
  }

  private buildClinicPlatform(): void {
    // Jembatan kayu penghubung dari sisi barat Explorer Camp (x = -30 s.d. x = -38, z = 0)
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(9, 0.35, 4.6), this.mat(0xb45309));
    bridge.position.set(-34, -0.08, 0);
    bridge.receiveShadow = true;
    this.group.add(bridge);

    // Pelataran utama Health Clinic (x = -38 s.d. x = -68, z = -15 s.d. +15)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 30), this.mat(0xf0fdf4));
    floor.position.set(-53, -0.35, 0);
    floor.receiveShadow = true;
    this.group.add(floor);

    const border = new THREE.Mesh(new THREE.BoxGeometry(30.8, 0.5, 30.8), this.mat(0x10b981));
    border.position.set(-53, -0.5, 0);
    this.group.add(border);

    // Bangunan Paviliun Health Clinic di sisi utara pelataran
    const clinicBody = new THREE.Mesh(new THREE.BoxGeometry(8, 3.6, 5), this.mat(0xffffff));
    clinicBody.position.set(-48, 1.8, -10);
    clinicBody.castShadow = true;

    const clinicRoof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.7, 5.8), this.mat(0x059669));
    clinicRoof.position.set(-48, 3.95, -10);

    // Simbol Palang Kesehatan Hijau di atap klinik
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.4), this.mat(0x10b981));
    crossH.position.set(-48, 4.8, -7.3);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.6, 0.4), this.mat(0x10b981));
    crossV.position.set(-48, 4.8, -7.3);

    this.group.add(clinicBody, clinicRoof, crossH, crossV);
    this.addBoxCollider(-48, -10, 8.2, 5.2, 'Bangunan Klinik');

    // Pembatas keliling pelataran klinik
    this.addBoxCollider(-68.2, 0, 1.0, 30, 'Batas Barat Klinik');
    this.addBoxCollider(-53, -15.2, 30, 1.0, 'Batas Utara Klinik');
    this.addBoxCollider(-53, 15.2, 30, 1.0, 'Batas Selatan Klinik');
    this.addBoxCollider(-38.2, -9.2, 1.0, 12.2, 'Dinding Depan Utara Klinik');
    this.addBoxCollider(-38.2, 9.2, 1.0, 12.2, 'Dinding Depan Selatan Klinik');
  }

  private buildCaseBoards(): void {
    const coords: [number, number][] = [
      [-45, 9.5],  // Kasus 1: Sembelit (Konstipasi)
      [-53, 10.5], // Kasus 2: Maag (Gastritis)
      [-60, 9.5]   // Kasus 3: Diare
    ];

    CLINIC_CASES_DETAIL.forEach((item, idx) => {
      const [x, z] = coords[idx];
      const board = new THREE.Group();
      board.position.set(x, 0, z);

      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2, 0.25), this.mat(0x334155));
      stand.position.y = 1.1;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 0.2), this.mat(0x0284c7));
      frame.position.y = 2.0;
      frame.castShadow = true;
      const screen = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.3, 0.24), this.mat(0xe0f2fe));
      screen.position.y = 2.0;

      board.add(stand, frame, screen);
      this.group.add(board);

      this.addBoxCollider(x, z, 2.7, 0.8, item.title);
      this.interactables.push({
        id: `clinic_case_${item.id}`,
        name: item.title,
        type: 'clinic_case',
        position: new THREE.Vector3(x, 0, z),
        radius: 3.4,
        promptText: `Pelajari ${item.title} [E]`
      });
    });
  }

  private buildDoctorNPC(): THREE.Mesh {
    const docPos = new THREE.Vector3(-48, 0, -5.5);
    const group = new THREE.Group();
    group.position.copy(docPos);

    const coat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.18, 0.5), this.mat(0xffffff));
    coat.position.y = 0.85;
    coat.castShadow = true;

    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.54), this.mat(0x10b981));
    tie.position.y = 0.95;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), this.mat(0xfde68a));
    head.position.y = 1.8;
    head.castShadow = true;

    const mirrorBand = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 10), this.mat(0x0284c7));
    mirrorBand.position.y = 2.05;

    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      this.mat(0xfacc15, 0xca8a04)
    );
    marker.position.y = 2.75;

    group.add(coat, tie, head, mirrorBand, marker);
    this.group.add(group);

    this.addBoxCollider(docPos.x, docPos.z, 1.0, 1.0, 'Dokter Sehat');
    this.interactables.push({
      id: 'npc_doctor',
      name: 'Dokter Sehat (Spesialis Pencernaan)',
      type: 'npc',
      position: docPos,
      radius: 3.5,
      promptText: 'Konsultasi dengan Dokter Sehat [E]'
    });

    return marker;
  }

  private buildKnowledgeGate(): THREE.Mesh {
    const gatePos = new THREE.Vector3(-64, 0, 0);
    const group = new THREE.Group();
    group.position.copy(gatePos);

    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), this.mat(0xfacc15));
    leftPillar.position.set(0, 2.6, -2.8);
    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), this.mat(0xfacc15));
    rightPillar.position.set(0, 2.6, 2.8);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 7.0), this.mat(0x0284c7));
    crown.position.set(0, 5.3, 0);

    const portal = new THREE.Mesh(
      new THREE.TorusGeometry(1.8, 0.22, 10, 24),
      this.mat(0x38bdf8, 0x0284c7)
    );
    portal.rotation.y = Math.PI / 2;
    portal.position.set(0, 2.6, 0);

    group.add(leftPillar, rightPillar, crown, portal);
    this.group.add(group);

    this.addBoxCollider(gatePos.x, gatePos.z, 1.8, 6.8, 'Knowledge Gate Bab 1');
    this.interactables.push({
      id: 'knowledge_gate_bab1',
      name: 'Knowledge Gate — Ujian Akhir Bab 1',
      type: 'gate',
      position: gatePos,
      radius: 4.0,
      promptText: 'Buka Knowledge Gate Bab 1 [E]'
    });

    return portal;
  }

  public update(dt: number): void {
    this.time += dt * 2.5;
    this.doctorMarker.position.y = 2.75 + Math.sin(this.time) * 0.14;
    this.doctorMarker.rotation.y += dt * 2;
    this.gatePortal.rotation.x += dt * 1.1;
  }
}