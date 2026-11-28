import * as THREE from 'three';
import { MARKET_STALLS_DETAIL } from '../data/bab1Data';
import { ColliderBox, InteractableObject } from '../types/game';

export class HealthyMarketArea {
  public readonly group = new THREE.Group();
  public readonly colliders: ColliderBox[] = [];
  public readonly interactables: InteractableObject[] = [];
  private nutritionistMarker: THREE.Mesh;
  private plateCore: THREE.Mesh;
  private time = 0;

  constructor() {
    this.buildMarketPlatform();
    this.buildFoodStalls();
    this.nutritionistMarker = this.buildNutritionistNPC();
    this.plateCore = this.buildIsiPiringkuTable();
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

  private buildMarketPlatform(): void {
    // Jembatan kayu penghubung dari sisi timur Explorer Camp (x = 30 s.d. x = 38, z = 0)
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(9, 0.35, 4.6), this.mat(0xb45309));
    bridge.position.set(34, -0.08, 0);
    bridge.receiveShadow = true;
    this.group.add(bridge);

    // Pelataran utama Healthy Food Market (x = 38 s.d. x = 66, z = -15 s.d. +15)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.8, 30), this.mat(0xfef3c7));
    floor.position.set(52, -0.35, 0);
    floor.receiveShadow = true;
    this.group.add(floor);

    const border = new THREE.Mesh(new THREE.BoxGeometry(28.8, 0.5, 30.8), this.mat(0x16a34a));
    border.position.set(52, -0.5, 0);
    this.group.add(border);

    // Gerbang Masuk Healthy Food Market di x = 38.5
    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.2, 0.8), this.mat(0x16a34a));
    leftPost.position.set(38.5, 2.1, -2.5);
    const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.2, 0.8), this.mat(0x16a34a));
    rightPost.position.set(38.5, 2.1, 2.5);
    const arch = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 6.0), this.mat(0xf59e0b));
    arch.position.set(38.5, 4.2, 0);
    this.group.add(leftPost, rightPost, arch);

    this.addBoxCollider(38.5, -2.5, 0.9, 0.9, 'Pilar Pasar Kiri');
    this.addBoxCollider(38.5, 2.5, 0.9, 0.9, 'Pilar Pasar Kanan');

    // Pembatas keliling pasar agar pemain aman dari jatuh ke laut
    this.addBoxCollider(66.2, 0, 1.0, 30, 'Batas Timur Pasar');
    this.addBoxCollider(52, -15.2, 28, 1.0, 'Batas Utara Pasar');
    this.addBoxCollider(52, 15.2, 28, 1.0, 'Batas Selatan Pasar');
    this.addBoxCollider(38.2, -9.2, 1.0, 12.2, 'Dinding Depan Utara Pasar');
    this.addBoxCollider(38.2, 9.2, 1.0, 12.2, 'Dinding Depan Selatan Pasar');
  }

  private buildFoodStalls(): void {
    const stallPositions: { x: number; z: number; roofColor: number; propColor: number }[] = [
      { x: 46, z: -10.5, roofColor: 0xf59e0b, propColor: 0xfef08a }, // Kios Makanan Pokok
      { x: 58, z: -10.5, roofColor: 0xef4444, propColor: 0xfca5a5 }, // Kios Lauk Pauk
      { x: 46, z: 10.5, roofColor: 0x10b981, propColor: 0x6ee7b7 },  // Kios Sayur-Mayur
      { x: 58, z: 10.5, roofColor: 0x8b5cf6, propColor: 0xc4b5fd }   // Kios Buah-Buahan
    ];

    MARKET_STALLS_DETAIL.forEach((stall, idx) => {
      const cfg = stallPositions[idx];
      const group = new THREE.Group();
      group.position.set(cfg.x, 0, cfg.z);

      // Meja Kios
      const counter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 2.0), this.mat(0x92400e));
      counter.position.y = 0.55;
      counter.castShadow = true;

      // Tiang & Kanopi Kios
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.2, 0.22), this.mat(0x78350f));
      p1.position.set(-1.9, 1.6, -0.8);
      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.2, 0.22), this.mat(0x78350f));
      p2.position.set(1.9, 1.6, -0.8);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.35, 2.6), this.mat(cfg.roofColor));
      roof.position.set(0, 3.25, 0);
      roof.castShadow = true;

      // Pajangan Makanan Low-Poly di atas meja
      for (let i = -1; i <= 1; i++) {
        const item = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 0), this.mat(cfg.propColor));
        item.position.set(i * 1.1, 1.35, 0);
        group.add(item);
      }

      group.add(counter, p1, p2, roof);
      this.group.add(group);

      this.addBoxCollider(cfg.x, cfg.z, 4.3, 2.2, stall.name);
      this.interactables.push({
        id: `market_stall_${stall.id}`,
        name: stall.name,
        type: 'stall',
        position: new THREE.Vector3(cfg.x, 0, cfg.z),
        radius: 3.6,
        promptText: `Periksa ${stall.name} [E]`
      });
    });
  }

  private buildNutritionistNPC(): THREE.Mesh {
    const npcPos = new THREE.Vector3(44, 0, -2.8);
    const group = new THREE.Group();
    group.position.copy(npcPos);

    const dress = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.15, 0.48), this.mat(0x10b981));
    dress.position.y = 0.85;
    dress.castShadow = true;

    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.85, 0.52), this.mat(0xffffff));
    apron.position.y = 0.8;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), this.mat(0xfde68a));
    head.position.y = 1.78;
    head.castShadow = true;

    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.35, 8), this.mat(0xffffff));
    hat.position.y = 2.22;

    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      this.mat(0xfacc15, 0xca8a04)
    );
    marker.position.y = 2.75;

    group.add(dress, apron, head, hat, marker);
    this.group.add(group);

    this.addBoxCollider(npcPos.x, npcPos.z, 1.0, 1.0, 'Ibu Gizi');
    this.interactables.push({
      id: 'npc_nutritionist',
      name: 'Ibu Gizi (Ahli Nutrisi)',
      type: 'npc',
      position: npcPos,
      radius: 3.5,
      promptText: 'Bicara dengan Ibu Gizi [E]'
    });

    return marker;
  }

  private buildIsiPiringkuTable(): THREE.Mesh {
    const tablePos = new THREE.Vector3(53, 0, 0);
    const group = new THREE.Group();
    group.position.copy(tablePos);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 1.05, 12), this.mat(0x1e293b));
    base.position.y = 0.52;
    base.castShadow = true;

    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.3, 0.14, 16),
      this.mat(0xffffff, 0x334155)
    );
    plate.position.y = 1.1;

    const core = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.14, 8, 16),
      this.mat(0x10b981, 0x059669)
    );
    core.rotation.x = Math.PI / 2;
    core.position.y = 1.65;

    group.add(base, plate, core);
    this.group.add(group);

    this.addBoxCollider(tablePos.x, tablePos.z, 3.6, 3.6, 'Meja Isi Piringku');
    this.interactables.push({
      id: 'market_isi_piringku',
      name: 'Meja Tantangan Isi Piringku',
      type: 'simulator',
      position: tablePos,
      radius: 3.8,
      promptText: 'Susun Menu Gizi Seimbang (Isi Piringku) [E]'
    });

    return core;
  }

  public update(dt: number): void {
    this.time += dt * 2.5;
    this.nutritionistMarker.position.y = 2.75 + Math.sin(this.time) * 0.14;
    this.nutritionistMarker.rotation.y += dt * 2;
    this.plateCore.rotation.z += dt * 1.4;
    this.plateCore.position.y = 1.65 + Math.sin(this.time * 1.2) * 0.12;
  }
}