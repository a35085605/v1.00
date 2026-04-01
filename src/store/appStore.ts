// src/store/appStore.ts
import { create } from 'zustand';

interface Tab {
  key: string;
  name: string;
  state: 'active' | 'TODO';
}

interface AppState {
  activeTab: number;
  tabs: Tab[];
  setActiveTab: (index: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeTab: 0,
  tabs: [
    { key: 'dataInput', name: '資料輸入區', state: 'active' },
    { key: 'dcSampling', name: 'DC 抽驗區（Word）', state: 'active' },
    { key: 'raSampling', name: 'RA 區（Word）', state: 'active' },
    { key: 'voltageCurrentTest', name: '電壓電流測試區（Word）', state: 'active' },
    { key: 'voltageResistanceTest', name: '電壓阻抗測試區（Excel）', state: 'active' }
  ],
  setActiveTab: (index: number) => {
    set((state) => {
      const tab = state.tabs[index];
      if (tab && tab.state !== 'TODO') {
        return { activeTab: index };
      }
      return state;
    });
  }
}));