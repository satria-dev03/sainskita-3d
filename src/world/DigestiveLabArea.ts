import * as THREE from 'three';
import { DIGESTIVE_ORGANS_DETAIL } from '../data/bab1Data';
import { ColliderBox, InteractableObject } from '../types/game';

export class DigestiveLabArea {
  public readonly group = new THREE.Group();
  public readonly colliders: ColliderBox[] = [];
  public readonly interactables: InteractableObject[] = [];
  private organMeshes: THREE.Object3D[] = [];
  private simOrb: THREE.Mesh;
  private time = 0;

  constructor() {
    this.buildLabPlatform();
    this.buildOrganStations();
    this.simOrb = this.buildSimulatorConsole();
  }

  private mat(color: number, emissive = 0x000000): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color,
      emissive,
      flatShading: true,
      roughness: 0.65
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

  private buildLabPlatform(): void {
    // Jembatan penghubung dari gerbang utara (z = -18.5) menuju pelataran Lab (z = -24 s.d. -52)
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.4, 8), this.mat(0xe2e8f0));
    walkway.position.set(0, -0.1, -21);
    walkway.receiveShadow = true;
    this.group.add(walkway);

    // Lantai utama Digestive Laboratory (z = -24 sampai z = -52, x = -18 sampai +18)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.8, 28), this.mat(0xf8fafc));
    floor.position.set(0, -0.35, -38);
    floor.receiveShadow = true;
    this.group.add(floor);

    // Lis lantai biru sains
    const trim = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.5, 28.8), this.mat(0x0284c7));
    trim.position.set(0, -0.5, -38);
    this.group.add(trim);

    // Pilar Kubah Terbuka Laboratorium di 4 sudut
    const pillarCoords: [number, number][] = [
      [-16.5, -25.5],
      [16.5, -25.5],
      [-16.5, -50.5],
      [16.5, -50.5]
    ];
    pillarCoords.forEach(([x, z]) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 6.5, 8), this.mat(0x38bdf8));
      pillar.position.set(x, 3.25, z);
      pillar.castShadow = true;
      this.group.add(pillar);
      this.addBoxCollider(x, z, 1.6, 1.6, 'Pilar Lab');
    });

    // Dinding pembatas keliling area laboratorium (agar pemain tidak jatuh ke laut)
    this.addBoxCollider(-18.2, -38, 1.0, 28, 'Batas Kiri Lab');
    this.addBoxCollider(18.2, -38, 1.0, 28, 'Batas Kanan Lab');
    this.addBoxCollider(0, -52.2, 36, 1.0, 'Batas Belakang Lab');
    // Pembatas depan kiri & kanan gerbang
    this.addBoxCollider(-10.5, -24.2, 15.5, 1.0, 'Dinding Depan Kiri Lab');
    this.addBoxCollider(10.5, -24.2, 15.5, 1.0, 'Dinding Depan Kanan Lab');

    // Papan Judul Besar Digestive Laboratory di belakang
    const bannerBack = new THREE.Mesh(new THREE.BoxGeometry(12, 2.2, 0.4), this.mat(0x0369a1));
    bannerBack.position.set(0, 4.5, -51);
    const bannerFront = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.7, 0.45), this.mat(0xfacc15));
    bannerFront.position.set(0, 4.5, -50.95);
    this.group.add(bannerBack, bannerFront);
  }

  private buildOrganStations(): void {
    // 7 Stasiun Organ disusun melingkar setengah lingkaran di dalam Lab
    const coords: [number, number][] = [
      [-12, -29], // 1. Mulut
      [-13, -37], // 2. Kerongkongan
      [-10, -45], // 3. Lambung
      [0, -47],   // 4. Usus Halus
      [10, -45],  // 5. Usus Besar
      [13, -37],  // 6. Rektum
      [12, -29]   // 7. Anus
    ];

    DIGESTIVE_ORGANS_DETAIL.forEach((organ, index) => {
      const [x, z] = coords[index];
      const stationGroup = new THREE.Group();
      stationGroup.position.set(x, 0, z);

      // Meja Pedestal Riset
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 1.1, 8), this.mat(0x334155));
      base.position.y = 0.55;
      base.castShadow = true;

      const topRing = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.18, 0.14, 12),
        this.mat(0x10b981, 0x065f46)
      );
      topRing.position.y = 1.12;

      // Replika 3D Low-Poly masing-masing organ melayang di atas meja
      const organModel = this.createOrgan3DModel(organ.id);
      organModel.position.y = 2.05;
      this.organMeshes.push(organModel);

      stationGroup.add(base, topRing, organModel);
      this.group.add(stationGroup);

      this.addBoxCollider(x, z, 2.3, 2.3, `Meja ${organ.name}`);
      this.interactables.push({
        id: `organ_${organ.id}`,
        name: `${index + 1}. ${organ.name}`,
        type: 'organ',
        position: new THREE.Vector3(x, 0, z),
        radius: 3.3,
        promptText: `Periksa Organ: ${organ.name} [E]`
      });
    });
  }

  private createOrgan3DModel(organId: string): THREE.Object3D {
    const group = new THREE.Group();
    switch (organId) {
      case 'mulut': {
        // Rahang atas & bawah dengan deretan gigi putih
        const upper = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.16, 6, 10, Math.PI), this.mat(0xf43f5e));
        const lower = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.16, 6, 10, Math.PI), this.mat(0xe11d48));
        lower.rotation.z = Math.PI;
        lower.position.y = -0.15;
        const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.2), this.mat(0xffffff));
        group.add(upper, lower, teeth);
        break;
      }
      case 'kerongkongan': {
        // Saluran tabung vertikal esofagus
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.15, 8), this.mat(0xfb7185));
        const bolus = new THREE.Mesh(new THREE.SphereGeometry(0.26, 7, 7), this.mat(0xfacc15));
        bolus.position.y = 0.15;
        group.add(tube, bolus);
        break;
      }
      case 'lambung': {
        // Kantong lambung melengkung
        const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), this.mat(0xf97316));
        body.scale.set(1.2, 0.9, 0.75);
        body.rotation.z = 0.4;
        group.add(body);
        break;
      }
      case 'usus_halus': {
        // Lipatan usus halus berkelok
        const coil1 = new THREE.Mesh(new THREE.TorusKnotGeometry(0.34, 0.11, 32, 6, 2, 3), this.mat(0xfda4af));
        group.add(coil1);
        break;
      }
      case 'usus_besar': {
        // Bingkai usus besar mengelilingi
        const frame = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.18, 7, 10), this.mat(0xd97706));
        group.add(frame);
        break;
      }
      case 'rektum': {
        // Kantong penyimpanan sementara sebelum anus
        const pouch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.95, 8), this.mat(0xb45309));
        group.add(pouch);
        break;
      }
      default: {
        // Anus (otot sfingter)
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 8, 12), this.mat(0x9a3412));
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
        break;
      }
    }
    return group;
  }

  private buildSimulatorConsole(): THREE.Mesh {
    // Konsol Meja Simulator Perjalanan Makanan di tengah Lab (0, 0, -37)
    const simPos = new THREE.Vector3(0, 0, -37);
    const consoleGroup = new THREE.Group();
    consoleGroup.position.copy(simPos);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 2.2), this.mat(0x1e293b));
    desk.position.y = 0.58;
    desk.castShadow = true;

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.15, 1.8),
      this.mat(0x38bdf8, 0x0284c7)
    );
    screen.position.y = 1.2;

    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 0),
      this.mat(0xfacc15, 0xca8a04)
    );
    orb.position.y = 1.95;

    consoleGroup.add(desk, screen, orb);
    this.group.add(consoleGroup);

    this.addBoxCollider(simPos.x, simPos.z, 3.3, 2.3, 'Meja Simulator');
    this.interactables.push({
      id: 'lab_food_simulator',
      name: 'Simulator Perjalanan Makanan',
      type: 'simulator',
      position: simPos,
      radius: 3.6,
      promptText: 'Jalankan Simulator Perjalanan Makanan [E]'
    });

    return orb;
  }

  public update(dt: number): void {
    this.time += dt * 2.4;
    this.organMeshes.forEach((mesh, idx) => {
      mesh.rotation.y += dt * 1.1;
      mesh.position.y = 2.05 + Math.sin(this.time + idx * 0.7) * 0.12;
    });
    this.simOrb.rotation.y -= dt * 1.5;
    this.simOrb.rotation.x += dt * 0.8;
    this.simOrb.position.y = 1.95 + Math.sin(this.time * 1.3) * 0.15;
  }
}