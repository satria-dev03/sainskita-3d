import * as THREE from 'three';

export type CharacterId = 'Firza' | 'Fio';
export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface PlayerPosition {
  x: number;
  y: number;
  z: number;
}

export interface GameSettings {
  quality: GraphicsQuality;
  cameraSensitivity: number;
}

export interface SaveData {
  id: string;
  character: CharacterId;
  playerName?: string;
  position: PlayerPosition;
  xp: number;
  level: number;
  coins: number;
  stars: number;
  badges: string[];
  completedMissions: string[];
  activeMissionId: string;
  missionStep: number;
  collectedSupplies: string[];
  inspectedOrgans: string[];
  inspectedStalls: string[];
  inspectedClinicCases: string[];
  world2Unlocked: boolean;
  settings: GameSettings;
  updatedAt: number;
}

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  label?: string;
}

export interface InteractableObject {
  id: string;
  name: string;
  type: 'npc' | 'board' | 'supply' | 'gate' | 'organ' | 'simulator' | 'stall' | 'clinic_case';
  position: THREE.Vector3;
  radius: number;
  promptText: string;
  mesh?: THREE.Object3D;
}

export interface WorldChapterInfo {
  id: number;
  title: string;
  subtitle: string;
  unlocked: boolean;
}

export interface DigestiveOrganDetail {
  id: string;
  name: string;
  shortRole: string;
  explanation: string[];
}

export interface MarketStallDetail {
  id: string;
  name: string;
  nutrientFocus: string;
  explanation: string[];
}

export interface ClinicCaseDetail {
  id: string;
  title: string;
  symptom: string;
  prevention: string;
  explanation: string[];
}