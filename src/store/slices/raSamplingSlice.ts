// src/store/slices/raSamplingSlice.ts
import { StateCreator } from 'zustand';
import { TableInstance } from '@/types/tables';
import { raSamplingTableDefinition } from '@/domain/tables/raSampling';
import { RASamplingRules } from '@/domain/sampling';
import { GlobalSamplingEngine } from '@/domain/sampling/samplingEngine';
import { NumberFormatter } from '@/domain/formatting';
import type { RootStore } from '../rootStore';

export interface RASamplingState {
  raSamplingTable: TableInstance | null;
  lastRASamplingTime: Date | null;
  raSamplingSources: Array<{ tableId: string; rowIndex: number }>;
  raSamplingConfig: {
    tableCount: number;
    rowCounts: number[];
  } | null;
}

export interface RASamplingActions {
  initializeRASampling: () => void;
  resampleRASampling: () => void; // 這裡的語義是「刷新」，Seed 來自 DCSamplingSlice
  updateRAHeaderData: (key: string, value: number | null) => void;
  updateRAIrradiance: (rowIndex: number, value: number | null) => void;
  recalculateRAFields: () => void;
  updateRASamplingFromDCInverter: () => void;
  checkAndResampleRAIfNeeded: () => void;
}

export type RASamplingSlice = RASamplingState & RASamplingActions;

export const createRASamplingSlice: StateCreator<RootStore, [], [], RASamplingSlice> = (set, get) => ({
  raSamplingTable: null,
  lastRASamplingTime: null,
  raSamplingSources: [],
  raSamplingConfig: null,

  initializeRASampling: () => {
    const raSamplingTable: TableInstance = {
      id: 'ra-sampling-1',
      tableType: 'raSampling',
      definition: raSamplingTableDefinition,
      headerData: {
        modulePower: { rawValue: null, formattedText: '', isGhost: true },
        expectedRa: { rawValue: null, formattedText: '', isGhost: true }
      },
      bodyData: [],
      metadata: {
        createdAt: new Date(),
        updatedAt: new Date(),
        order: 0
      }
    };

    set({ raSamplingTable });
    // 初始化時使用現有的 Seed 進行一次計算
    get().resampleRASampling();
  },

  // ✨ RA 重新抽驗：使用 Shared Seed
  resampleRASampling: () => {
    const state = get();
    const dcInverterTables = state.dcInverterTables;
    const seed = state.samplingSeed; // ✨ 從 RootStore (DCSamplingSlice) 取得共用 Seed

    if (!dcInverterTables || dcInverterTables.length === 0) {
      console.warn('無 DC&INV 表格可供 RA 抽驗');
      return;
    }

    const newConfig = {
      tableCount: dcInverterTables.length,
      rowCounts: dcInverterTables.map(t => t.bodyData.length)
    };

    // 使用與 DC 相同的 Seed 進行抽驗，確保選中的是同一列
    const sources = GlobalSamplingEngine.sampleFromDCInverter(dcInverterTables, seed);
    
    // 建立新的 RA 數據，保留舊的 irradiance 輸入 (如果有的話)
    const samplingData = sources.map((source, idx) => {
      const dcTable = dcInverterTables.find(t => t.id === source.tableId);
      if (!dcTable) return {};
      
      const newRow = RASamplingRules.createRASamplingRow(source, dcTable);

      // ✨ 嘗試保留舊的 irradiance 數據
      // 只有當 source (tableId + rowIndex) 完全匹配時才保留，這裡簡化為按 index 保留
      // 在實際操作中，如果 Seed 改變，source 就變了，保留 irradiance 可能意義不大，
      // 但如果是 "update" (Seed 沒變)，則必須保留。
      // 這裡 resampleRASampling 通常發生在 Seed 改變或初始化，因此我們清空 irradiance 是合理的，
      // 但為了體驗，如果只是切換 Tab 導致的 refresh，應該保留。
      // *然而*，因為我們現在區分了 resample (換seed) 和 update (不換seed)，
      // 這裡如果是因為按了「重新抽驗」，使用者預期是全新的，所以不強制保留 irradiance 也可以。
      // 但為了安全起見，若 source 沒變，我們還是保留。
      
      const oldRow = state.raSamplingTable?.bodyData[idx];
      const oldSource = state.raSamplingSources[idx];
      
      if (oldRow && oldSource && 
          oldSource.tableId === source.tableId && 
          oldSource.rowIndex === source.rowIndex &&
          oldRow.irradiance && !oldRow.irradiance.isGhost) {
          newRow.irradiance = oldRow.irradiance;
      }
      
      return newRow;
    });

    set((state) => ({
      raSamplingTable: state.raSamplingTable ? {
        ...state.raSamplingTable,
        bodyData: samplingData,
        metadata: {
          ...state.raSamplingTable.metadata,
          updatedAt: new Date()
        }
      } : null,
      raSamplingSources: sources,
      raSamplingConfig: newConfig,
      lastRASamplingTime: new Date()
    }));

    // console.log('RA 抽驗更新 (Seed: ' + seed + ')');
    
    get().recalculateRAFields();
  },

  updateRAHeaderData: (key, value) => {
    console.log('🔧 updateRAHeaderData 被呼叫:', { key, value });
    
    set(state => {
      if (!state.raSamplingTable) {
        console.warn('❌ raSamplingTable 不存在');
        return state;
      }
      
      // 格式化值
      let formattedText = '';
      if (value !== null && value !== undefined) {
        const unit = key === 'modulePower' ? 'W' : '%';
        const formatResult = NumberFormatter.format(value, {
          unit,
          precision: 0,
          appendUnit: true
        });
        formattedText = formatResult.formattedText;
      }
      
      const updatedHeader = {
        ...state.raSamplingTable.headerData,
        [key]: {
          rawValue: value,
          formattedText,
          isGhost: value === null || value === undefined
        }
      };

      console.log('✅ Header 更新完成:', updatedHeader);

      return {
        raSamplingTable: {
          ...state.raSamplingTable,
          headerData: updatedHeader,
          metadata: {
            ...state.raSamplingTable.metadata,
            updatedAt: new Date()
          }
        }
      };
    });
    
    // 延遲重新計算，確保 state 更新完成
    setTimeout(() => {
      console.log('🔄 觸發重新計算');
      get().recalculateRAFields();
    }, 0);
  },

  updateRAIrradiance: (rowIndex, value) => {
    set(state => {
      if (!state.raSamplingTable) return state;
      
      const updatedBodyData = [...state.raSamplingTable.bodyData];
      
      let formattedText = '';
      if (value !== null && value !== undefined) {
        const formatResult = NumberFormatter.format(value, {
          unit: 'W/m²',
          precision: 0,
          appendUnit: true
        });
        formattedText = formatResult.formattedText;
      }
      
      updatedBodyData[rowIndex] = {
        ...updatedBodyData[rowIndex],
        irradiance: {
          rawValue: value,
          formattedText,
          isGhost: value === null || value === undefined
        }
      };

      return {
        raSamplingTable: {
          ...state.raSamplingTable,
          bodyData: updatedBodyData,
          metadata: {
            ...state.raSamplingTable.metadata,
            updatedAt: new Date()
          }
        }
      };
    });

    setTimeout(() => get().recalculateRAFields(), 0);
  },

  recalculateRAFields: () => {
    const state = get();
    if (!state.raSamplingTable || !state.raSamplingSources) {
      console.log('⚠️ recalculateRAFields: 缺少必要資料');
      return;
    }

    const modulePower = state.raSamplingTable.headerData?.modulePower?.rawValue;
    const expectedRa = state.raSamplingTable.headerData?.expectedRa?.rawValue;
    
    console.log('🧮 開始計算 RA 衍生欄位:', { modulePower, expectedRa });
    
    const updatedBodyData = state.raSamplingTable.bodyData.map((row, idx) => {
      const source = state.raSamplingSources[idx];
      if (!source) return row;

      const dcTable = state.dcInverterTables.find(t => t.id === source.tableId);
      if (!dcTable) return row;

      const stringCount = dcTable.bodyData[source.rowIndex]?.stringCount?.rawValue;
      const irradiance = row.irradiance?.rawValue;

      const calculatedFields = RASamplingRules.calculateDerivedFields(
        row,
        stringCount,
        modulePower,
        expectedRa,
        irradiance
      );

      return { ...row, ...calculatedFields };
    });

    set(state => ({
      raSamplingTable: state.raSamplingTable ? {
        ...state.raSamplingTable,
        bodyData: updatedBodyData,
        metadata: {
          ...state.raSamplingTable.metadata,
          updatedAt: new Date()
        }
      } : null
    }));
    
    console.log('✅ RA 衍生欄位計算完成');
  },

  updateRASamplingFromDCInverter: () => {
    // 當來源資料變更時呼叫 (Seed 不變)
    get().resampleRASampling();
  },

  checkAndResampleRAIfNeeded: () => {
     // 委派給 resampleRASampling，它會處理配置變更
     get().resampleRASampling();
  }
});