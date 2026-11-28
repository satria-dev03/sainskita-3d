import {
  CLINIC_CASES_DETAIL,
  DIGESTIVE_ORGANS_DETAIL,
  MARKET_STALLS_DETAIL
} from '../data/bab1Data';
import { SaveData } from '../types/game';

export interface MissionStatusView {
  title: string;
  stepDescription: string;
  isCompleted: boolean;
}

export class MissionSystem {
  private saveData: SaveData;
  private onRewardEarned: (xp: number, coins: number, stars: number, badgeId?: string) => void;

  constructor(
    saveData: SaveData,
    onRewardEarned: (xp: number, coins: number, stars: number, badgeId?: string) => void
  ) {
    this.saveData = saveData;
    this.onRewardEarned = onRewardEarned;
  }

  public getStatusView(): MissionStatusView {
    if (this.saveData.completedMissions.includes('misi_5')) {
      return {
        title: 'BAB 1 TUNTAS SEMPURNA! 👑',
        stepDescription: 'Seluruh misi Healthy Body Island selesai & World 2: Breathing World telah terbuka!',
        isCompleted: true
      };
    }

    if (this.saveData.completedMissions.includes('misi_4')) {
      const caseCount = this.saveData.inspectedClinicCases.length;
      if (caseCount < CLINIC_CASES_DETAIL.length) {
        return {
          title: `Misi 5: Klinik Kesehatan (${caseCount}/3)`,
          stepDescription: 'Berjalanlah ke sisi BARAT Explorer Camp menuju Health Clinic & pelajari 3 kasus gangguan pencernaan!',
          isCompleted: false
        };
      }
      return {
        title: 'Misi 5: Buka Knowledge Gate!',
        stepDescription: 'Ketiga kasus selesai! Dekati Knowledge Gate di ujung barat klinik untuk Ujian Akhir Bab 1.',
        isCompleted: false
      };
    }

    if (this.saveData.completedMissions.includes('misi_3')) {
      const stallCount = this.saveData.inspectedStalls.length;
      if (stallCount < MARKET_STALLS_DETAIL.length) {
        return {
          title: `Misi 4: Kunjungi Kios Gizi (${stallCount}/4)`,
          stepDescription: 'Berjalanlah ke sisi TIMUR Explorer Camp menyeberangi jembatan menuju Healthy Food Market!',
          isCompleted: false
        };
      }
      return {
        title: 'Misi 4: Susun Menu Isi Piringku!',
        stepDescription: 'Keempat kios sudah diperiksa! Klik Meja Isi Piringku di tengah pasar untuk menyusun menu sehat.',
        isCompleted: false
      };
    }

    if (this.saveData.completedMissions.includes('misi_2')) {
      return {
        title: 'Misi 3: Simulasi Perjalanan Makanan',
        stepDescription: 'Gunakan Meja Simulator di tengah Digestive Laboratory untuk memandu perjalanan makanan!',
        isCompleted: false
      };
    }

    if (this.saveData.completedMissions.includes('misi_1')) {
      const count = this.saveData.inspectedOrgans.length;
      if (count < DIGESTIVE_ORGANS_DETAIL.length) {
        return {
          title: `Misi 2: Kenali Organ (${count}/7)`,
          stepDescription: 'Masuki Gerbang Utara menuju Digestive Laboratory dan periksa ketujuh meja organ!',
          isCompleted: false
        };
      }
      return {
        title: 'Misi 2: Uji Fungsi Organ!',
        stepDescription: 'Ketujuh organ sudah diperiksa! Temui Profesor Sains atau klik Meja Simulator untuk tes pencocokan.',
        isCompleted: false
      };
    }

    switch (this.saveData.missionStep) {
      case 0:
        return {
          title: 'Misi 1: Penjelajah Baru',
          stepDescription: 'Temui Profesor Sains di dekat tenda Explorer Camp.',
          isCompleted: false
        };
      case 1:
        return {
          title: 'Misi 1: Perlengkapan Riset',
          stepDescription: 'Ambil Jurnal Penjelajah (kotak kuning berkilau) di sisi timur kamp.',
          isCompleted: false
        };
      case 2:
        return {
          title: 'Misi 1: Susun Jalur Pencernaan',
          stepDescription: 'Kembali kepada Profesor Sains dan susun urutan 7 organ pencernaan.',
          isCompleted: false
        };
      default:
        return {
          title: 'Misi 1: Penjelajah Baru',
          stepDescription: 'Berinteraksi dengan Profesor Sains.',
          isCompleted: false
        };
    }
  }

  public advanceToStep(step: number): void {
    if (this.saveData.missionStep < step) {
      this.saveData.missionStep = step;
    }
  }

  public collectSupply(supplyId: string): boolean {
    if (!this.saveData.collectedSupplies.includes(supplyId)) {
      this.saveData.collectedSupplies.push(supplyId);
      this.advanceToStep(2);
      this.onRewardEarned(25, 10, 0);
      return true;
    }
    return false;
  }

  public completeMission1(): boolean {
    if (!this.saveData.completedMissions.includes('misi_1')) {
      this.saveData.completedMissions.push('misi_1');
      this.saveData.activeMissionId = 'misi_2';
      this.saveData.missionStep = 3;
      this.onRewardEarned(100, 50, 1, 'badge_young_explorer');
      return true;
    }
    return false;
  }

  public recordOrganInspected(organId: string): boolean {
    if (!this.saveData.inspectedOrgans.includes(organId)) {
      this.saveData.inspectedOrgans.push(organId);
      this.onRewardEarned(15, 5, 0);
      return true;
    }
    return false;
  }

  public hasInspectedAllOrgans(): boolean {
    return this.saveData.inspectedOrgans.length >= DIGESTIVE_ORGANS_DETAIL.length;
  }

  public completeMission2(): boolean {
    if (!this.saveData.completedMissions.includes('misi_2')) {
      this.saveData.completedMissions.push('misi_2');
      this.saveData.activeMissionId = 'misi_3';
      this.onRewardEarned(150, 75, 1, 'badge_organ_detective');
      return true;
    }
    return false;
  }

  public completeMission3(): boolean {
    if (!this.saveData.completedMissions.includes('misi_3')) {
      this.saveData.completedMissions.push('misi_3');
      this.saveData.activeMissionId = 'misi_4';
      this.onRewardEarned(200, 100, 2, 'badge_sim_master');
      return true;
    }
    return false;
  }

  public recordStallInspected(stallId: string): boolean {
    if (!this.saveData.inspectedStalls.includes(stallId)) {
      this.saveData.inspectedStalls.push(stallId);
      this.onRewardEarned(20, 10, 0);
      return true;
    }
    return false;
  }

  public hasInspectedAllStalls(): boolean {
    return this.saveData.inspectedStalls.length >= MARKET_STALLS_DETAIL.length;
  }

  public completeMission4(): boolean {
    if (!this.saveData.completedMissions.includes('misi_4')) {
      this.saveData.completedMissions.push('misi_4');
      this.saveData.activeMissionId = 'misi_5';
      this.onRewardEarned(250, 120, 2, 'badge_nutrition_hero');
      return true;
    }
    return false;
  }

  public recordClinicCaseInspected(caseId: string): boolean {
    if (!this.saveData.inspectedClinicCases.includes(caseId)) {
      this.saveData.inspectedClinicCases.push(caseId);
      this.onRewardEarned(25, 15, 0);
      return true;
    }
    return false;
  }

  public hasInspectedAllClinicCases(): boolean {
    return this.saveData.inspectedClinicCases.length >= CLINIC_CASES_DETAIL.length;
  }

  public completeMission5(): boolean {
    if (!this.saveData.completedMissions.includes('misi_5')) {
      this.saveData.completedMissions.push('misi_5');
      this.saveData.world2Unlocked = true;
      this.onRewardEarned(350, 200, 3, 'badge_body_guardian');
      return true;
    }
    return false;
  }
}