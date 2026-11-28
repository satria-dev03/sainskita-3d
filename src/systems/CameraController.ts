import * as THREE from 'three';

export class CameraController {
  private camera: THREE.PerspectiveCamera;
  private yaw = 0;
  private pitch = 0.38;
  private distance = 8.5;
  private sensitivity = 1.0;
  private currentPos = new THREE.Vector3(0, 6, 20);
  private currentLook = new THREE.Vector3(0, 1.5, 12);

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
  }

  public setSensitivity(val: number): void {
    this.sensitivity = val;
  }

  public rotate(deltaX: number, deltaY: number): void {
    this.yaw -= deltaX * 0.005 * this.sensitivity;
    this.pitch += deltaY * 0.004 * this.sensitivity;
    this.pitch = Math.max(0.15, Math.min(1.15, this.pitch));
  }

  public getForwardDirection(): THREE.Vector3 {
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    return forward.normalize();
  }

  public getRightDirection(): THREE.Vector3 {
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    return right.normalize();
  }

  public update(dt: number, targetPosition: THREE.Vector3): void {
    const offsetX = Math.sin(this.yaw) * Math.cos(this.pitch) * this.distance;
    const offsetY = Math.sin(this.pitch) * this.distance + 1.4;
    const offsetZ = Math.cos(this.yaw) * Math.cos(this.pitch) * this.distance;

    const desiredPos = new THREE.Vector3(
      targetPosition.x + offsetX,
      targetPosition.y + offsetY,
      targetPosition.z + offsetZ
    );

    const desiredLook = new THREE.Vector3(
      targetPosition.x,
      targetPosition.y + 1.4,
      targetPosition.z
    );

    const smooth = 1 - Math.exp(-10 * dt);
    this.currentPos.lerp(desiredPos, smooth);
    this.currentLook.lerp(desiredLook, smooth);

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
  }
}