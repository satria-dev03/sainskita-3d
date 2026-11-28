import * as THREE from 'three';

export class ProfessorNPC {
  public readonly group: THREE.Group;
  private marker: THREE.Mesh;
  private time = 0;

  constructor(position: THREE.Vector3) {
    this.group = new THREE.Group();
    this.group.position.copy(position);

    const mat = (color: number) =>
      new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.6 });

    const coat = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.15, 0.5), mat(0xffffff));
    coat.position.y = 0.85;
    coat.castShadow = true;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.64, 0.64), mat(0xfde68a));
    head.position.y = 1.8;
    head.castShadow = true;

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.68), mat(0xe2e8f0));
    hair.position.y = 2.12;

    const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.08), mat(0x0284c7));
    glasses.position.set(0, 1.84, 0.32);

    this.marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        flatShading: true
      })
    );
    this.marker.position.y = 2.65;

    this.group.add(coat, head, hair, glasses, this.marker);
  }

  public update(dt: number, playerPos: THREE.Vector3): void {
    this.time += dt * 3;
    this.marker.position.y = 2.65 + Math.sin(this.time) * 0.14;
    this.marker.rotation.y += dt * 2;

    const dist = this.group.position.distanceTo(playerPos);
    if (dist < 7) {
      const angle = Math.atan2(
        playerPos.x - this.group.position.x,
        playerPos.z - this.group.position.z
      );
      this.group.rotation.y = angle;
    }
  }
}