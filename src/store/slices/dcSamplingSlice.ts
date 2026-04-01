// src/store/slices/dcSamplingSlice.ts

import { StateCreator } from 'zustand';
import { TableInstance } from '@/types/tables';
import { dcSamplingTableDefinition } from '@/domain/tables/dcSampling';
import { DcSamplingRules } from '@/domain/sampling/dcSamplingRowFactory';
import { GlobalSamplingEngine } from '@/domain/sampling/samplingEngine';
import type { RootStore } from '../rootStore';

export interface DCSamplingState {
  dcSamplingTable: TableInstance | null;
  lastSamplingTime: Date | null;
  samplingSources: Array<{ tableId: string; rowIndex: number }>;
  samplingConfig: {
    tableCount: number;
    rowCounts: number[];
  } | null;
  samplingSeed: number; // ✨ 新增：持久化的隨機種子
}

export interface DCSamplingActions {
  initializeDCSampling: () => void;
  resampleDCSampling: () => void; // 這是「重新抽驗」按鈕觸發的動作
  updateDCSamplingFromDCInverter: () => void; // 這是當來源資料變更時的同步動作
  checkAndResampleIfNeeded: () => void;
  setSamplingSeed: (seed: number) => void; // ✨ 供外部或初始化使用
}

export type DCSamplingSlice = DCSamplingState & DCSamplingActions;

export const createDCSamplingSlice: StateCreator<RootStore, [], [], DCSamplingSlice> = (set, get) => ({
  dcSamplingTable: null,
  lastSamplingTime: null,
  samplingSources: [],
  samplingConfig: null,
  samplingSeed: 42, // 預設值，之後會被 loadStore 覆蓋或初始化

  initializeDCSampling: () => {
    const dcSamplingTable: TableInstance = {
      id: 'dc-sampling-1',
      tableType: 'dcSampling',
      definition: dcSamplingTableDefinition,
      bodyData: [],
      metadata: {
        createdAt: new Date(),
        updatedAt: new Date(),
        order: 0
      }
    };

    // 如果是第一次初始化且沒有從 localStorage 載入 seed，則生成一個隨機的
    const currentSeed = get().samplingSeed || Date.now();
    
    set({ dcSamplingTable, samplingSeed: currentSeed });
    
    // 執行初始抽驗
    get().updateDCSamplingFromDCInverter();
  },

  // ✨ 重點：重新抽驗 (Re-sample)
  // 此動作會改變 Seed，從而改變所有抽驗結果
  resampleDCSampling: () => {
    const state = get();
    const dcInverterTables = state.dcInverterTables;

    if (!dcInverterTables || dcInverterTables.length === 0) {
      console.warn('無 DC&INV 表格可供抽驗');
      return;
    }

    // 1. 生成新的隨機種子
    const newSeed = Date.now() + Math.floor(Math.random() * 1000);
    console.log('🎲 重新抽驗，生成新種子:', newSeed);

    // 2. 更新 Seed
    set({ samplingSeed: newSeed });

    // 3. 使用新種子執行 DC 抽驗
    get().updateDCSamplingFromDCInverter();

    // 4. ✨ 同步觸發 RA 抽驗 (確保兩者使用相同種子同步更新)
    get().resampleRASampling();
  },

  // ✨ 使用「當前 Seed」更新資料
  // 當來源表格行數改變，或剛生成新 Seed 時呼叫此函數
  updateDCSamplingFromDCInverter: () => {
    const state = get();
    const dcInverterTables = state.dcInverterTables;
    const seed = state.samplingSeed; // 取得當前種子

    if (!dcInverterTables || dcInverterTables.length === 0) return;

    // 記錄當前配置
    const newConfig = {
      tableCount: dcInverterTables.length,
      rowCounts: dcInverterTables.map(t => t.bodyData.length)
    };

    // 使用全局引擎 + Seed 計算抽驗來源
    const sources = GlobalSamplingEngine.sampleFromDCInverter(dcInverterTables, seed);
    
    // 建立抽驗資料
    const samplingData = sources.map(source => {
      const dcTable = dcInverterTables.find(t => t.id === source.tableId);
      if (!dcTable) return {};
      return DcSamplingRules.createDCSamplingRow(source, dcTable);
    });

    // 更新表格
    set((state) => ({
      dcSamplingTable: state.dcSamplingTable ? {
        ...state.dcSamplingTable,
        bodyData: samplingData,
        metadata: {
          ...state.dcSamplingTable.metadata,
          updatedAt: new Date()
        }
      } : null,
      samplingSources: sources,
      samplingConfig: newConfig,
      lastSamplingTime: new Date()
    }));

    // Log
    const description = GlobalSamplingEngine.getSamplingDescription(
      newConfig.tableCount,
      newConfig.rowCounts,
      seed
    );
    // console.log('DC 抽驗更新 (Seed: ' + seed + '):', description);
  },

  checkAndResampleIfNeeded: () => {
    const state = get();
    const dcInverterTables = state.dcInverterTables;

    if (!state.samplingConfig || !dcInverterTables) {
      return;
    }

    const currentConfig = {
      tableCount: dcInverterTables.length,
      rowCounts: dcInverterTables.map(t => t.bodyData.length)
    };

    const configChanged = GlobalSamplingEngine.isConfigChanged(
      state.samplingConfig.tableCount,
      state.samplingConfig.rowCounts,
      currentConfig.tableCount,
      currentConfig.rowCounts
    );

    if (configChanged) {
      console.log('配置變更偵測到，使用當前 Seed 重新計算抽驗位置');
      // 注意：這裡不呼叫 resampleDCSampling (因為不想改變 seed)，而是呼叫 update
      get().updateDCSamplingFromDCInverter();
      // 同樣更新 RA
      get().updateRASamplingFromDCInverter();
    }
  },

  setSamplingSeed: (seed: number) => {
    const normalizedSeed = Math.trunc(seed);
    set({ samplingSeed: normalizedSeed });
    get().updateDCSamplingFromDCInverter();
    get().resampleRASampling();
  }
});
