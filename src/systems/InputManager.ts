import * as THREE from 'three';
import { CameraController } from './CameraController';

export class InputManager {
  private keys = new Set<string>();
  private joyVec = new THREE.Vector2(0, 0);
  public isRunning = false;

  public onJump?: () => void;
  public onInteract?: () => void;
  public onPause?: () => void;

  private isMouseDragging = false;
  private lastMouseX = 0;
  private lastMouseY = 0;

  private camTouchId: number | null = null;
  private lastCamTouchX = 0;
  private lastCamTouchY = 0;

  constructor(canvas: HTMLCanvasElement, cameraController: CameraController) {
    this.setupKeyboard();
    this.setupMouseCamera(canvas, cameraController);
    this.setupTouchControls(canvas, cameraController);
  }

  private setupKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (e.code === 'Space') this.onJump?.();
      if (e.code === 'KeyE') this.onInteract?.();
      if (e.code === 'Escape') this.onPause?.();
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.isRunning = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.isRunning = false;
    });
  }

  private setupMouseCamera(canvas: HTMLCanvasElement, cameraController: CameraController): void {
    canvas.addEventListener('mousedown', (e) => {
      this.isMouseDragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isMouseDragging) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      cameraController.rotate(dx, dy);
    });

    window.addEventListener('mouseup', () => {
      this.isMouseDragging = false;
    });
  }

  private setupTouchControls(canvas: HTMLCanvasElement, cameraController: CameraController): void {
    canvas.addEventListener('touchstart', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (this.camTouchId === null) {
          this.camTouchId = t.identifier;
          this.lastCamTouchX = t.clientX;
          this.lastCamTouchY = t.clientY;
        }
      }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.camTouchId) {
          const dx = t.clientX - this.lastCamTouchX;
          const dy = t.clientY - this.lastCamTouchY;
          this.lastCamTouchX = t.clientX;
          this.lastCamTouchY = t.clientY;
          cameraController.rotate(dx * 1.4, dy * 1.4);
        }
      }
    }, { passive: true });

    const endCamTouch = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === this.camTouchId) {
          this.camTouchId = null;
        }
      }
    };
    canvas.addEventListener('touchend', endCamTouch);
    canvas.addEventListener('touchcancel', endCamTouch);

    const joyZone = document.getElementById('joystick-zone')!;
    const joyStick = document.getElementById('joystick-stick')!;
    const maxRadius = 36;
    let joyTouchId: number | null = null;

    const updateStick = (clientX: number, clientY: number) => {
      const rect = joyZone.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      let dx = clientX - centerX;
      let dy = clientY - centerY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joyVec.set(dx / maxRadius, dy / maxRadius);
    };

    joyZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      joyTouchId = t.identifier;
      updateStick(t.clientX, t.clientY);
    });

    joyZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === joyTouchId) {
          updateStick(t.clientX, t.clientY);
        }
      }
    });

    const resetJoy = () => {
      joyTouchId = null;
      joyStick.style.transform = `translate(0px, 0px)`;
      this.joyVec.set(0, 0);
    };
    joyZone.addEventListener('touchend', resetJoy);
    joyZone.addEventListener('touchcancel', resetJoy);

    document.getElementById('btn-touch-jump')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.onJump?.();
    });

    document.getElementById('btn-touch-interact')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.onInteract?.();
    });

    const runBtn = document.getElementById('btn-touch-run');
    runBtn?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.isRunning = true;
    });
    runBtn?.addEventListener('touchend', () => {
      this.isRunning = false;
    });
  }

  public getMovementVector(cameraController: CameraController): THREE.Vector3 {
    let forwardInput = 0;
    let rightInput = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forwardInput += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forwardInput -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) rightInput += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) rightInput -= 1;

    if (this.joyVec.lengthSq() > 0.01) {
      rightInput += this.joyVec.x;
      forwardInput -= this.joyVec.y;
    }

    const forward = cameraController.getForwardDirection();
    const right = cameraController.getRightDirection();

    const dir = new THREE.Vector3();
    dir.addScaledVector(forward, forwardInput);
    dir.addScaledVector(right, rightInput);

    if (dir.lengthSq() > 1) dir.normalize();
    return dir;
  }
}