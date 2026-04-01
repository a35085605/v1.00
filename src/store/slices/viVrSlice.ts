// src/store/slices/viVrSlice.ts
import { StateCreator } from 'zustand';
import { TableInstance } from '@/types/tables';
import { DerivationRules } from '@/domain/business-rules';
import type { RootStore } from '../rootStore';

export interface VIVRState {
  viTables: TableInstance[];
  vrTables: TableInstance[];
}

export interface VIVRActions {
  initializeVIVRTables: () => void;
  updateVIVRTables: () => void;
}

export type VIVRSlice = VIVRState & VIVRActions;

export const createVIVRSlice: StateCreator<RootStore, [], [], VIVRSlice> = (set, get) => ({
  viTables: [],
  vrTables: [],

  initializeVIVRTables: () => {
    const state = get();
    const dcInverterTables = state.dcInverterTables;

    if (!dcInverterTables || dcInverterTables.length === 0) {
      console.warn('無 DC&INV 表格可供衍生 VI/VR 表格');
      set({ viTables: [], vrTables: [] });
      return;
    }

    const { viTables, vrTables } = DerivationRules.deriveAllTables(dcInverterTables);
    
    set({ viTables, vrTables });
    console.log('VI/VR 表格已衍生:', viTables.length, '個 VI 表格,', vrTables.length, '個 VR 表格');
  },

  updateVIVRTables: () => {
    get().initializeVIVRTables();
  }
});