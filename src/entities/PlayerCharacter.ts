import * as THREE from 'three';
import { CharacterId, ColliderBox } from '../types/game';

export class PlayerCharacter {
  public readonly group: THREE.Group;
  private leftLeg: THREE.Group;
  private rightLeg: THREE.Group;
  private leftArm: THREE.Group;
  private rightArm: THREE.Group;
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

    const isFirza = characterId === 'Firza';

   // Palet warna pakaian & perlengkapan petualang muda
    const skinColor = isFirza ? 0xc68642 : 0xfde0c8; // Sawo matang vs putih natural cerah
    const hairColor = 0x161412;
    const shirtColor = isFirza ? 0x0284c7 : 0xfb7185; // Kaus petualang biru vs pink cerah
    const vestColor = isFirza ? 0xd6b88d : 0xc084fc; // Rompi petualang krem khaki vs ungu muda
    const cargoColor = isFirza ? 0x78553a : 0x4c1d95; // Celana pendek kargo petualang
    const shoeColor = isFirza ? 0x1d4ed8 : 0xec4899; // Sneakers biru-putih vs pink-putih
    const bagMainColor = isFirza ? 0x2563eb : 0xf472b6; // Ransel biru vs pink
    const bagAccentColor = isFirza ? 0xfacc15 : 0x7e22ce; // Kuning vs ungu
    const watchColor = isFirza ? 0x0284c7 : 0xdb2777; // Smartwatch biru vs pink

    const mat = (color: number, roughness = 0.55, metalness = 0.05) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    // --- KAKI KIRI & KANAN (Celana pendek kargo petualang, kaos kaki putih, sneakers) ---
    const createLeg = (xPos: number) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(xPos, 0.48, 0);

      // Celana pendek kargo
      const upperLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.115, 0.25, 16),
        mat(cargoColor)
      );
      upperLeg.position.y = 0.08;
      upperLeg.castShadow = true;

      // Kantong kargo samping paha
      const sideCargoPocket = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.1, 0.09),
        mat(isFirza ? 0x65452d : 0x3b0764)
      );
      sideCargoPocket.position.set(xPos < 0 ? -0.11 : 0.11, 0.07, 0);

      // Betis
      const lowerLeg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.08, 0.24, 8, 16),
        mat(skinColor)
      );
      lowerLeg.position.y = -0.14;
      lowerLeg.castShadow = true;

      // Kaos kaki putih
      const sock = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 0.16, 16),
        mat(0xffffff)
      );
      sock.position.y = -0.26;

      // Sneakers biru-putih / pink-putih
      const shoeBody = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.095, 0.15, 8, 16),
        mat(shoeColor)
      );
      shoeBody.rotation.x = Math.PI / 2;
      shoeBody.position.set(0, -0.37, 0.05);
      shoeBody.castShadow = true;

      // Lidah & tali sepatu putih
      const shoeLace = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.04, 0.12),
        mat(0xffffff)
      );
      shoeLace.position.set(0, -0.31, 0.06);

      // Sol sepatu putih
      const shoeSole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.105, 0.045, 16),
        mat(0xffffff)
      );
      shoeSole.scale.set(1, 1, 1.48);
      shoeSole.position.set(0, -0.43, 0.05);

      legGroup.add(upperLeg, sideCargoPocket, lowerLeg, sock, shoeBody, shoeLace, shoeSole);
      return legGroup;
    };

    this.leftLeg = createLeg(-0.15);
    this.rightLeg = createLeg(0.15);

    // --- BADAN / PAKAIAN PETUALANG MUDA (KAUS + ROMPI LAPANGAN + CELANA KARGO) ---
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 0.96;

    // Kaus dalam petualang
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.245, 0.38, 12, 20),
      mat(shirtColor)
    );
    torso.scale.set(1.02, 1, 0.78);
    torso.castShadow = true;
    torsoGroup.add(torso);

    // Rompi lapangan petualang (sisi kiri & kanan terbuka di bagian tengah)
    const vestPanelGeo = new THREE.BoxGeometry(0.18, 0.44, 0.39);
    const leftVest = new THREE.Mesh(vestPanelGeo, mat(vestColor));
    leftVest.position.set(-0.15, 0.02, 0.01);
    leftVest.castShadow = true;

    const rightVest = new THREE.Mesh(vestPanelGeo, mat(vestColor));
    rightVest.position.set(0.15, 0.02, 0.01);
    rightVest.castShadow = true;

    // Punggung rompi petualang
    const backVest = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.44, 0.14),
      mat(vestColor)
    );
    backVest.position.set(0, 0.02, -0.13);
    torsoGroup.add(leftVest, rightVest, backVest);

    // Kantong rompi & lencana penjelajah IPAS
    const vestPocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.11, 0.03),
      mat(isFirza ? 0xc2a275 : 0xa855f7)
    );
    vestPocket.position.set(0.15, -0.06, 0.21);

    const explorerPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.02, 16),
      mat(0xfacc15, 0.3, 0.4)
    );
    explorerPin.rotation.x = Math.PI / 2;
    explorerPin.position.set(-0.15, 0.13, 0.21);
    torsoGroup.add(vestPocket, explorerPin);

    // Syal / neckerchief petualang di leher
    const scarfRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.155, 0.038, 10, 20),
      mat(isFirza ? 0xfacc15 : 0xf43f5e)
    );
    scarfRing.rotation.x = Math.PI / 2 + 0.18;
    scarfRing.position.set(0, 0.28, 0.03);

    const scarfTail = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.16, 4),
      mat(isFirza ? 0xfacc15 : 0xf43f5e)
    );
    scarfTail.rotation.x = Math.PI;
    scarfTail.scale.set(1, 1, 0.35);
    scarfTail.position.set(0, 0.17, 0.2);
    torsoGroup.add(scarfRing, scarfTail);

    // Bagian pinggul celana kargo petualang + sabuk utilitas
    const cargoHip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.26, 0.24, 20),
      mat(cargoColor)
    );
    cargoHip.scale.set(1.04, 1, 0.84);
    cargoHip.position.y = -0.27;
    cargoHip.castShadow = true;

    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.256, 0.256, 0.05, 20),
      mat(0x1e293b)
    );
    belt.scale.set(1.04, 1, 0.85);
    belt.position.y = -0.17;

    const beltBuckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.06, 0.03),
      mat(0xfacc15, 0.3, 0.5)
    );
    beltBuckle.position.set(0, -0.17, 0.215);
    torsoGroup.add(cargoHip, belt, beltBuckle);

    // --- RANSEL PETUALANG & AKSESORI KHAS ---
    const backpackGroup = new THREE.Group();
    backpackGroup.position.set(0, 0.98, -0.24);

    const backpack = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.19, 0.26, 10, 16),
      mat(bagMainColor)
    );
    backpack.scale.set(1.1, 1, 0.65);
    backpack.castShadow = true;

    const bagPocket = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.13, 0.11, 8, 14),
      mat(bagAccentColor)
    );
    bagPocket.scale.set(1.1, 1, 0.6);
    bagPocket.position.set(0, -0.08, -0.09);

    backpackGroup.add(backpack, bagPocket);

    if (isFirza) {
      // Botol minum di sisi kanan tas Firza
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.18, 12),
        mat(0x38bdf8, 0.3)
      );
      bottle.position.set(0.22, -0.04, 0);
      const bottleCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12),
        mat(0xfacc15)
      );
      bottleCap.position.set(0.22, 0.07, 0);

      // Lencana kompas emas pada tas Firza
      const compassBadge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16),
        mat(0xfacc15, 0.3, 0.4)
      );
      compassBadge.rotation.x = Math.PI / 2;
      compassBadge.position.set(-0.08, 0.08, -0.125);

      backpackGroup.add(bottle, bottleCap, compassBadge);
    } else {
      // Gantungan kelinci putih pada tas Fio
      const bunnyHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.048, 12, 12),
        mat(0xffffff)
      );
      bunnyHead.position.set(0.21, -0.06, -0.04);
      const earL = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.014, 0.045, 6, 8),
        mat(0xffffff)
      );
      earL.position.set(0.195, -0.005, -0.04);
      const earR = earL.clone();
      earR.position.x = 0.225;

      // Kamera digital mini menggantung di samping sabuk Fio
      const cameraBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.075, 0.05),
        mat(0x334155, 0.3, 0.3)
      );
      cameraBody.position.set(0.26, -0.2, 0.16);
      const cameraLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12),
        mat(0x94a3b8, 0.2, 0.6)
      );
      cameraLens.rotation.x = Math.PI / 2;
      cameraLens.position.set(0.26, -0.2, 0.195);

      backpackGroup.add(bunnyHead, earL, earR, cameraBody, cameraLens);
    }

    // --- LENGAN KIRI & KANAN + SMARTWATCH + JURNAL FIO ---
    const createArm = (xPos: number, isLeft: boolean) => {
      const armGroup = new THREE.Group();
      armGroup.position.set(xPos, 1.16, 0);

      // Lengan kaus petualang
      const sleeve = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 14, 14),
        mat(shirtColor)
      );
      sleeve.scale.set(1, 1.25, 1);

      const arm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.065, 0.3, 8, 14),
        mat(skinColor)
      );
      arm.position.y = -0.21;
      arm.castShadow = true;

      const hand = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 14, 14),
        mat(skinColor)
      );
      hand.position.y = -0.4;

      armGroup.add(sleeve, arm, hand);

      // Smartwatch di pergelangan tangan kiri (Firza biru, Fio pink)
      if (isLeft) {
        const strap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.072, 0.072, 0.045, 14),
          mat(watchColor)
        );
        strap.position.y = -0.32;
        const screen = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.055, 0.03),
          mat(0x38bdf8, 0.2, 0.5)
        );
        screen.position.set(0, -0.32, 0.065);
        armGroup.add(strap, screen);
      }

      // Buku jurnal eksplorasi kecil di tangan kanan Fio
      if (!isFirza && !isLeft) {
        const journal = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.16, 0.13),
          mat(0xa855f7)
        );
        journal.position.set(0.02, -0.42, 0.04);
        armGroup.add(journal);
      }

      return armGroup;
    };

    this.leftArm = createArm(-0.34, true);
    this.rightArm = createArm(0.34, false);

    // --- KEPALA & WAJAH ANAK SD KELAS 6 EKSPRESIF ---
    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 1.65;

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 24, 24),
      mat(skinColor, 0.62)
    );
    head.scale.set(1.0, 1.02, 0.96);
    head.castShadow = true;
    this.headGroup.add(head);

    // Telinga
    const earGeo = new THREE.SphereGeometry(0.068, 12, 12);
    const leftEar = new THREE.Mesh(earGeo, mat(skinColor));
    leftEar.position.set(-0.33, -0.02, 0);
    const rightEar = new THREE.Mesh(earGeo, mat(skinColor));
    rightEar.position.set(0.33, -0.02, 0);
    this.headGroup.add(leftEar, rightEar);

    // Mata cokelat gelap ekspresif
    const buildEye = (x: number) => {
      const eyeWrap = new THREE.Group();
      eyeWrap.position.set(x, 0.03, 0.295);
      const white = new THREE.Mesh(
        new THREE.SphereGeometry(0.064, 14, 14),
        mat(0xffffff, 0.2)
      );
      white.scale.set(1, 1.12, 0.58);
      const iris = new THREE.Mesh(
        new THREE.SphereGeometry(0.044, 14, 14),
        mat(0x3b1d0e, 0.2) // Cokelat gelap
      );
      iris.position.set(0, 0, 0.022);
      const shine = new THREE.Mesh(
        new THREE.SphereGeometry(0.017, 10, 10),
        mat(0xffffff, 0.1)
      );
      shine.position.set(0.015, 0.016, 0.052);
      eyeWrap.add(white, iris, shine);
      return eyeWrap;
    };

    this.headGroup.add(buildEye(-0.125), buildEye(0.125));

    // Alis ramah
    const browGeo = new THREE.CapsuleGeometry(0.014, 0.058, 6, 10);
    const leftBrow = new THREE.Mesh(browGeo, mat(hairColor));
    leftBrow.rotation.z = Math.PI / 2 - 0.08;
    leftBrow.position.set(-0.125, 0.125, 0.315);

    const rightBrow = new THREE.Mesh(browGeo, mat(hairColor));
    rightBrow.rotation.z = Math.PI / 2 + 0.08;
    rightBrow.position.set(0.125, 0.125, 0.315);
    this.headGroup.add(leftBrow, rightBrow);

    // Hidung & senyum ramah
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 12, 12),
      mat(isFirza ? 0xb47236 : 0xf4a27e)
    );
    nose.position.set(0, -0.02, 0.345);

    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.015, 8, 16, Math.PI),
      mat(0xbe123c)
    );
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.075, 0.315);
    this.headGroup.add(nose, smile);

    // --- RAMBUT & AKSESORI KEPALA KHAS (TANPA PONI) ---
    if (isFirza) {
      // Rambut hitam pendek rapi tanpa poni, dahi bersih terbuka
      const hairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.355, 22, 22, 0, Math.PI * 2, 0, Math.PI * 0.54),
        mat(hairColor, 0.7)
      );
      hairCap.rotation.x = 0.36;
      hairCap.position.set(0, 0.03, -0.04);
      this.headGroup.add(hairCap);

      // Topi petualang biru
      const hatBrim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.44, 0.46, 0.035, 24),
        mat(0x1d4ed8)
      );
      hatBrim.position.set(0, 0.25, -0.02);
      hatBrim.rotation.x = 0.14;

      const hatCrown = new THREE.Mesh(
        new THREE.SphereGeometry(0.295, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
        mat(0x2563eb)
      );
      hatCrown.position.set(0, 0.25, -0.02);
      hatCrown.rotation.x = 0.14;

      const hatBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.045, 20),
        mat(0xfacc15)
      );
      hatBand.position.set(0, 0.27, -0.02);
      hatBand.rotation.x = 0.14;

      this.headGroup.add(hatBrim, hatCrown, hatBand);
    } else {
      // Rambut hitam Fio tanpa poni (dahi bersih) + ponytail
      const hairCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.358, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.58),
        mat(hairColor, 0.65)
      );
      hairCap.rotation.x = 0.42;
      hairCap.position.set(0, 0.03, -0.05);
      this.headGroup.add(hairCap);

      // Rambut samping kiri & kanan agar membingkai wajah dari depan
      const sideHairGeo = new THREE.CapsuleGeometry(0.065, 0.22, 8, 12);
      const leftSideHair = new THREE.Mesh(sideHairGeo, mat(hairColor, 0.65));
      leftSideHair.position.set(-0.31, -0.04, -0.06);
      leftSideHair.rotation.z = -0.12;

      const rightSideHair = new THREE.Mesh(sideHairGeo, mat(hairColor, 0.65));
      rightSideHair.position.set(0.31, -0.04, -0.06);
      rightSideHair.rotation.z = 0.12;
      this.headGroup.add(leftSideHair, rightSideHair);

      // Jepit rambut berbentuk bunga (pink & kuning) di sisi kanan kepala
      const flowerCenter = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 10, 10),
        mat(0xfacc15)
      );
      flowerCenter.position.set(0.22, 0.22, 0.18);
      this.headGroup.add(flowerCenter);

      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(
          new THREE.SphereGeometry(0.024, 8, 8),
          mat(0xf472b6)
        );
        petal.position.set(
          0.22 + Math.cos(angle) * 0.032,
          0.22 + Math.sin(angle) * 0.032,
          0.18
        );
        this.headGroup.add(petal);
      }

      // Kuncir ponytail tinggi di belakang atas kepala
      const hairTie = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.028, 10, 16),
        mat(0xec4899)
      );
      hairTie.rotation.x = -0.5;
      hairTie.position.set(0, 0.24, -0.28);

      const ponytail = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.11, 0.36, 10, 16),
        mat(hairColor, 0.65)
      );
      ponytail.position.set(0, 0.1, -0.37);
      ponytail.rotation.x = 0.38;

      this.headGroup.add(hairTie, ponytail);
    }

    this.group.add(
      this.leftLeg,
      this.rightLeg,
      torsoGroup,
      backpackGroup,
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

  private isInsideWalkableZone(
    x: number,
    z: number,
    islandRadius: number,
    worldId: 1 | 2 = 1
  ): boolean {
    if (worldId === 2) {
      // 1. Pulau Oxygen Basecamp (radius ~28)
      const inOxygenCamp = Math.hypot(x, z) < 26.5;
      // 2. Jembatan Utara -> Laboratorium Paru-Paru
      const onNorthBridgeW2 = Math.abs(x) <= 2.1 && z <= -24 && z >= -36;
      const inLungLab = Math.abs(x) <= 16.5 && z <= -34.5 && z >= -61.5;
      // 3. Jembatan Barat -> Klinik Udara Bersih
      const onWestBridgeW2 = Math.abs(z) <= 2.1 && x <= -26 && x >= -40;
      const inAirClinic = x <= -38.5 && x >= -65.5 && Math.abs(z) <= 13.5;

      return inOxygenCamp || onNorthBridgeW2 || inLungLab || onWestBridgeW2 || inAirClinic;
    }

    // 1. Pulau Explorer Camp (World 1)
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
    islandRadius: number,
    worldId: 1 | 2 = 1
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
        this.isInsideWalkableZone(nextX, this.group.position.z, islandRadius, worldId) &&
        !this.checkCollision(nextX, this.group.position.z, colliders)
      ) {
        this.group.position.x = nextX;
      }
      if (
        this.isInsideWalkableZone(this.group.position.x, nextZ, islandRadius, worldId) &&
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