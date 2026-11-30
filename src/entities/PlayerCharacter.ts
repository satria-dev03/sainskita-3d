import * as THREE from 'three';
import { CharacterId, ColliderBox } from '../types/game';

export class PlayerCharacter {
  public readonly group: THREE.Group;
  private leftLeg: THREE.Mesh;
  private rightLeg: THREE.Mesh;
  private leftArm: THREE.Mesh;
  private rightArm: THREE.Mesh;
  private headGroup: THREE.Group;

  public velocityY = 0;
  public isGrounded = true;
  private walkTime = 0;
  private interactAnimTimer = 0;

  private readonly radius = 0.55;
  private readonly gravity = -24;
  private readonly jumpForce = 9.5;

  constructor(characterId: CharacterId) {
    this.group = new THREE.Group();

    const isRaka = characterId === 'Firza';
    const shirtColor = isRaka ? 0x0284c7 : 0xf59e0b;
    const pantsColor = 0x334155;
    const skinColor = 0xfcd34d;
    const bagColor = isRaka ? 0x10b981 : 0xef4444;
    const hatColor = isRaka ? 0x15803d : 0xfacc15;

    const mat = (color: number) =>
      new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.7 });

    const legGeo = new THREE.BoxGeometry(0.26, 0.65, 0.28);
    this.leftLeg = new THREE.Mesh(legGeo, mat(pantsColor));
    this.leftLeg.position.set(-0.18, 0.35, 0);
    this.leftLeg.castShadow = true;

    this.rightLeg = new THREE.Mesh(legGeo, mat(pantsColor));
    this.rightLeg.position.set(0.18, 0.35, 0);
    this.rightLeg.castShadow = true;

    const shoeGeo = new THREE.BoxGeometry(0.28, 0.16, 0.38);
    const leftShoe = new THREE.Mesh(shoeGeo, mat(0x78350f));
    leftShoe.position.set(0, -0.28, 0.05);
    this.leftLeg.add(leftShoe);

    const rightShoe = new THREE.Mesh(shoeGeo, mat(0x78350f));
    rightShoe.position.set(0, -0.28, 0.05);
    this.rightLeg.add(rightShoe);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.82, 0.44), mat(shirtColor));
    torso.position.y = 1.08;
    torso.castShadow = true;

    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.64, 0.28), mat(bagColor));
    backpack.position.set(0, 1.1, -0.34);
    backpack.castShadow = true;

    const armGeo = new THREE.BoxGeometry(0.22, 0.68, 0.22);
    this.leftArm = new THREE.Mesh(armGeo, mat(skinColor));
    this.leftArm.position.set(-0.5, 1.08, 0);
    this.leftArm.castShadow = true;

    this.rightArm = new THREE.Mesh(armGeo, mat(skinColor));
    this.rightArm.position.set(0.5, 1.08, 0);
    this.rightArm.castShadow = true;

    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 1.82;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), mat(skinColor));
    head.castShadow = true;
    this.headGroup.add(head);

    const eyeGeo = new THREE.BoxGeometry(0.08, 0.1, 0.05);
    const eyeMat = mat(0x0f172a);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.15, 0.05, 0.31);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.15, 0.05, 0.31);
    this.headGroup.add(leftEye, rightEye);

    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.08, 8), mat(hatColor));
    hatBrim.position.y = 0.32;
    const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.22, 8), mat(hatColor));
    hatTop.position.y = 0.44;
    this.headGroup.add(hatBrim, hatTop);

    this.group.add(
      this.leftLeg,
      this.rightLeg,
      torso,
      backpack,
      this.leftArm,
      this.rightArm,
      this.headGroup
    );
  }

  public triggerInteractAnim(): void {
    this.interactAnimTimer = 0.45;
  }

  public jump(): void {
    if (this.isGrounded) {
      this.velocityY = this.jumpForce;
      this.isGrounded = false;
    }
  }

  private isInsideWalkableZone(x: number, z: number, islandRadius: number): boolean {
    // 1. Pulau Explorer Camp
    const inCamp = Math.hypot(x, z) < islandRadius - 1.5;
    // 2. Jembatan Utara -> Digestive Laboratory
    const onNorthBridge = Math.abs(x) <= 2.1 && z <= -15 && z >= -25;
    const inLab = Math.abs(x) <= 17.2 && z <= -24 && z >= -51.2;
    // 3. Jembatan Timur -> Healthy Food Market
    const onEastBridge = Math.abs(z) <= 2.0 && x >= 29 && x <= 39;
    const inMarket = x >= 38 && x <= 65.2 && Math.abs(z) <= 14.2;
    // 4. Jembatan Barat -> Health Clinic & Knowledge Gate
    const onWestBridge = Math.abs(z) <= 2.0 && x <= -29 && x >= -39;
    const inClinic = x <= -38 && x >= -67.2 && Math.abs(z) <= 14.2;

    return inCamp || onNorthBridge || inLab || onEastBridge || inMarket || onWestBridge || inClinic;
  }

  public update(
    dt: number,
    moveDir: THREE.Vector3,
    isRunning: boolean,
    colliders: ColliderBox[],
    islandRadius: number
  ): void {
    const speed = isRunning ? 9.5 : 5.4;
    const isMoving = moveDir.lengthSq() > 0.001;

    if (isMoving) {
      const targetAngle = Math.atan2(moveDir.x, moveDir.z);
      let diff = targetAngle - this.group.rotation.y;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      this.group.rotation.y += diff * Math.min(1, dt * 12);

      const nextX = this.group.position.x + moveDir.x * speed * dt;
      const nextZ = this.group.position.z + moveDir.z * speed * dt;

      if (
        this.isInsideWalkableZone(nextX, this.group.position.z, islandRadius) &&
        !this.checkCollision(nextX, this.group.position.z, colliders)
      ) {
        this.group.position.x = nextX;
      }
      if (
        this.isInsideWalkableZone(this.group.position.x, nextZ, islandRadius) &&
        !this.checkCollision(this.group.position.x, nextZ, colliders)
      ) {
        this.group.position.z = nextZ;
      }
    }

    this.velocityY += this.gravity * dt;
    this.group.position.y += this.velocityY * dt;
    if (this.group.position.y <= 0) {
      this.group.position.y = 0;
      this.velocityY = 0;
      this.isGrounded = true;
    }

    if (this.interactAnimTimer > 0) {
      this.interactAnimTimer -= dt;
      this.rightArm.rotation.x = -Math.PI * 0.65;
    } else if (!this.isGrounded) {
      this.leftLeg.rotation.x = 0.45;
      this.rightLeg.rotation.x = -0.35;
      this.leftArm.rotation.x = -0.6;
      this.rightArm.rotation.x = -0.6;
    } else if (isMoving) {
      const freq = isRunning ? 14 : 9;
      const amp = isRunning ? 0.85 : 0.55;
      this.walkTime += dt * freq;
      this.leftLeg.rotation.x = Math.sin(this.walkTime) * amp;
      this.rightLeg.rotation.x = -Math.sin(this.walkTime) * amp;
      this.leftArm.rotation.x = -Math.sin(this.walkTime) * amp * 0.8;
      this.rightArm.rotation.x = Math.sin(this.walkTime) * amp * 0.8;
    } else {
      this.walkTime += dt * 2.5;
      this.leftLeg.rotation.x = 0;
      this.rightLeg.rotation.x = 0;
      this.leftArm.rotation.x = Math.sin(this.walkTime) * 0.06;
      this.rightArm.rotation.x = -Math.sin(this.walkTime) * 0.06;
    }
  }

  private checkCollision(x: number, z: number, colliders: ColliderBox[]): boolean {
    for (const box of colliders) {
      if (
        x + this.radius > box.minX &&
        x - this.radius < box.maxX &&
        z + this.radius > box.minZ &&
        z - this.radius < box.maxZ
      ) {
        return true;
      }
    }
    return false;
  }
}