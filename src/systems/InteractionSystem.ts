import * as THREE from 'three';
import { InteractableObject } from '../types/game';

export class InteractionSystem {
  private objects: InteractableObject[];
  public nearestObject: InteractableObject | null = null;

  constructor(objects: InteractableObject[]) {
    this.objects = objects;
  }

  public setObjects(objects: InteractableObject[]): void {
    this.objects = objects;
    this.nearestObject = null;
  }

  public update(playerPos: THREE.Vector3): InteractableObject | null {
    let closest: InteractableObject | null = null;
    let bestDist = Infinity;

    for (const obj of this.objects) {
      const dist = playerPos.distanceTo(obj.position);
      if (dist <= obj.radius && dist < bestDist) {
        bestDist = dist;
        closest = obj;
      }
    }

    this.nearestObject = closest;
    return closest;
  }
}