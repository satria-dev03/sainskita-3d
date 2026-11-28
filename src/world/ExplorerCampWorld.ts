import * as THREE from 'three';
import { ColliderBox, InteractableObject } from '../types/game';
import { ProfessorNPC } from '../entities/ProfessorNPC';

export class ExplorerCampWorld {
  public readonly group = new THREE.Group();
  public readonly colliders: ColliderBox[] = [];
  public readonly interactables: InteractableObject[] = [];
  public readonly islandRadius = 32;
  public professor!: ProfessorNPC;

  private gateBarrierMesh!: THREE.Mesh;
  private gateCollider!: ColliderBox;
  public isGateUnlocked = false;

  constructor() {
    this.buildTerrain();
    this.buildCampStructures();
    this.buildNatureAndPath();
    this.buildLabEntranceGate();
  }

  private mat(color: number): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: 0.8
    });
  }

  private addBoxCollider(cx: number, cz: number, w: number, d: number, label?: string): ColliderBox {
    const box: ColliderBox = {
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      label
    };
    this.colliders.push(box);
    return box;
  }

  private buildTerrain(): void {
    const ocean = new THREE.Mesh(
      new THREE.CylinderGeometry(140, 140, 1, 28),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 })
    );
    ocean.position.y = -0.8;
    this.group.add(ocean);

    const beach = new THREE.Mesh(
      new THREE.CylinderGeometry(this.islandRadius + 2.5, this.islandRadius + 4, 0.8, 24),
      this.mat(0xfef08a)
    );
    beach.position.y = -0.45;
    beach.receiveShadow = true;
    this.group.add(beach);

    const grass = new THREE.Mesh(
      new THREE.CylinderGeometry(this.islandRadius, this.islandRadius + 1.2, 0.6, 24),
      this.mat(0x4ade80)
    );
    grass.position.y = -0.3;
    grass.receiveShadow = true;
    this.group.add(grass);
  }

  private buildCampStructures(): void {
    const tentGroup = new THREE.Group();
    tentGroup.position.set(-7, 0, -4);
    const tentBody = new THREE.Mesh(new THREE.ConeGeometry(3.4, 3.6, 4), this.mat(0xf97316));
    tentBody.position.y = 1.8;
    tentBody.rotation.y = Math.PI / 4;
    tentBody.castShadow = true;
    tentGroup.add(tentBody);
    this.group.add(tentGroup);
    this.addBoxCollider(-7, -4, 4.4, 4.4, 'Tenda Kamp');

    const profPos = new THREE.Vector3(-2.5, 0, -2);
    this.professor = new ProfessorNPC(profPos);
    this.group.add(this.professor.group);
    this.addBoxCollider(profPos.x, profPos.z, 1.0, 1.0, 'Profesor Sains');
    this.interactables.push({
      id: 'npc_professor',
      name: 'Profesor Sains',
      type: 'npc',
      position: profPos,
      radius: 3.4,
      promptText: 'Bicara dengan Profesor Sains [E]'
    });

    const boardPos = new THREE.Vector3(3.8, 0, 2.5);
    const boardGroup = new THREE.Group();
    boardGroup.position.copy(boardPos);
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 0.2), this.mat(0x78350f));
    postL.position.set(-1.1, 1.1, 0);
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 0.2), this.mat(0x78350f));
    postR.position.set(1.1, 1.1, 0);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 0.18), this.mat(0xfef9c3));
    panel.position.set(0, 1.7, 0);
    panel.castShadow = true;
    boardGroup.add(postL, postR, panel);
    this.group.add(boardGroup);
    this.addBoxCollider(boardPos.x, boardPos.z, 2.6, 0.6, 'Papan Informasi');
    this.interactables.push({
      id: 'camp_info_board',
      name: 'Papan Informasi Bab 1',
      type: 'board',
      position: boardPos,
      radius: 3.2,
      promptText: 'Baca Papan Informasi Pencernaan [E]'
    });

    const supplyPos = new THREE.Vector3(7.5, 0, -5.5);
    const supplyCrate = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.1, 1.1),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0x854d0e,
        flatShading: true
      })
    );
    supplyCrate.position.set(supplyPos.x, 0.55, supplyPos.z);
    supplyCrate.castShadow = true;
    this.group.add(supplyCrate);
    this.addBoxCollider(supplyPos.x, supplyPos.z, 1.2, 1.2, 'Kotak Jurnal');
    this.interactables.push({
      id: 'item_explorer_journal',
      name: 'Jurnal & Kaca Pembesar Penjelajah',
      type: 'supply',
      position: supplyPos,
      radius: 3.0,
      promptText: 'Ambil Jurnal Penjelajah [E]',
      mesh: supplyCrate
    });
  }

  private buildNatureAndPath(): void {
    for (let z = 12; z >= -18; z -= 2.2) {
      const stone = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.25, 0.12, 7),
        this.mat(0xd6d3d1)
      );
      stone.position.set(Math.sin(z * 0.2) * 0.6, 0.04, z);
      stone.receiveShadow = true;
      this.group.add(stone);
    }

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 6.0), this.mat(0x92400e));
    bridge.position.set(0, 0.12, -14);
    bridge.receiveShadow = true;
    this.group.add(bridge);

    const treeCoords: [number, number][] = [
      [-14, 8], [-16, -6], [-11, -15], [13, 9], [16, -3], [12, -14], [-18, 1], [17, 4]
    ];
    treeCoords.forEach(([x, z]) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.2, 6), this.mat(0x78350f));
      trunk.position.y = 1.1;
      trunk.castShadow = true;

      const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.6, 7), this.mat(0x16a34a));
      leaves.position.y = 3.4;
      leaves.castShadow = true;

      tree.add(trunk, leaves);
      this.group.add(tree);
      this.addBoxCollider(x, z, 1.1, 1.1, 'Pohon');
    });

    const rockCoords: [number, number][] = [
      [-9, 10], [10, 11], [-12, -10], [11, -10]
    ];
    rockCoords.forEach(([x, z]) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 0), this.mat(0x94a3b8));
      rock.position.set(x, 0.5, z);
      rock.castShadow = true;
      this.group.add(rock);
      this.addBoxCollider(x, z, 1.4, 1.4, 'Batu');
    });
  }

  private buildLabEntranceGate(): void {
    const gatePos = new THREE.Vector3(0, 0, -18.5);
    const gateGroup = new THREE.Group();
    gateGroup.position.copy(gatePos);

    const pillarGeo = new THREE.BoxGeometry(0.8, 4.4, 0.8);
    const leftPillar = new THREE.Mesh(pillarGeo, this.mat(0x0284c7));
    leftPillar.position.set(-2.4, 2.2, 0);
    const rightPillar = new THREE.Mesh(pillarGeo, this.mat(0x0284c7));
    rightPillar.position.set(2.4, 2.2, 0);
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.8, 0.9), this.mat(0xfacc15));
    topBeam.position.set(0, 4.4, 0);

    // Palang penghalang gerbang (akan terangkat saat Misi 1 selesai)
    this.gateBarrierMesh = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 2.2, 0.25),
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.75,
        flatShading: true
      })
    );
    this.gateBarrierMesh.position.set(0, 1.3, 0);

    gateGroup.add(leftPillar, rightPillar, topBeam, this.gateBarrierMesh);
    this.group.add(gateGroup);

    // Pilar kiri & kanan selalu solid
    this.addBoxCollider(-2.4, gatePos.z, 0.9, 0.9, 'Pilar Gerbang Kiri');
    this.addBoxCollider(2.4, gatePos.z, 0.9, 0.9, 'Pilar Gerbang Kanan');
    // Collider penghalang tengah yang bisa dilepas saat Misi 1 selesai
    this.gateCollider = this.addBoxCollider(0, gatePos.z, 3.8, 0.8, 'Palang Gerbang Lab');

    this.interactables.push({
      id: 'gate_digestive_lab',
      name: 'Gerbang Digestive Laboratory',
      type: 'gate',
      position: gatePos,
      radius: 3.5,
      promptText: 'Periksa Gerbang Digestive Laboratory [E]'
    });
  }

  public unlockLabGate(): void {
    if (this.isGateUnlocked) return;
    this.isGateUnlocked = true;
    this.gateBarrierMesh.visible = false;
    const idx = this.colliders.indexOf(this.gateCollider);
    if (idx !== -1) {
      this.colliders.splice(idx, 1);
    }
  }
}