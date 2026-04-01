// src/store/persistence.ts
import { RootStore } from './rootStore';

const STORAGE_KEY = 'photovoltaic-data-v1';
const AUTOSAVE_INTERVAL = 5000; // 5秒自動儲存一次

/**
 * 需要持久化的欄位（排除執行時狀態）
 */
const PERSISTABLE_FIELDS = [
  'acPanel',
  'dcInverterTables',
  'smartDecimalMode',
  'rPairMode',
  'enterMovesDownMode',
  'dcSamplingTable',
  'lastSamplingTime',
  'samplingSources',
  'samplingConfig',
  'samplingSeed',
  'raSamplingTable',
  'lastRASamplingTime',
  'raSamplingSources',
  'raSamplingConfig',
  'viTables',
  'vrTables'
] as const;

/**
 * 儲存 Store 資料至 localStorage
 */
export const saveStore = (state: Partial<RootStore>): boolean => {
  try {
    const dataToSave: any = {};
    
    // 只儲存需要持久化的欄位
    PERSISTABLE_FIELDS.forEach(field => {
      if (field in state) {
        dataToSave[field] = (state as any)[field];
      }
    });

    // 加入元數據
    const persistedData = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      data: dataToSave
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedData));
    console.log('✓ Store 已儲存至 localStorage');
    return true;
  } catch (error) {
    console.error('儲存 Store 失敗:', error);
    return false;
  }
};

/**
 * 從 localStorage 載入 Store 資料
 */
export const loadStore = (): Partial<RootStore> | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    
    if (!stored) {
      console.log('無儲存資料');
      return null;
    }

    const persistedData = JSON.parse(stored);
    
    // 檢查版本
    if (persistedData.version !== '1.0') {
      console.warn('儲存資料版本不符，跳過載入');
      return null;
    }

    // 還原日期物件
    const restoredData = restoreDates(persistedData.data);
    
    console.log('✓ Store 已從 localStorage 載入');
    console.log('  儲存時間:', persistedData.timestamp);
    
    return restoredData;
  } catch (error) {
    console.error('載入 Store 失敗:', error);
    return null;
  }
};

/**
 * 清除儲存資料
 */
export const clearStore = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    console.log('✓ Store 已清除');
  } catch (error) {
    console.error('清除 Store 失敗:', error);
  }
};

/**
 * 還原 JSON 中的日期字串為 Date 物件
 */
const restoreDates = (data: any): any => {
  if (data === null || data === undefined) {
    return data;
  }

  if (typeof data === 'string' && isISODateString(data)) {
    return new Date(data);
  }

  if (Array.isArray(data)) {
    return data.map(restoreDates);
  }

  if (typeof data === 'object') {
    const restored: any = {};
    for (const key in data) {
      restored[key] = restoreDates(data[key]);
    }
    return restored;
  }

  return data;
};

/**
 * 檢查字串是否為 ISO 日期格式
 */
const isISODateString = (value: string): boolean => {
  const isoDateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
  return isoDateRegex.test(value);
};

/**
 * 設定自動儲存
 */
export const setupAutoSave = (getState: () => RootStore): () => void => {
  console.log('🔄 自動儲存已啟用 (每 5 秒)');
  
  const intervalId = setInterval(() => {
    const state = getState();
    saveStore(state);
  }, AUTOSAVE_INTERVAL);

  // 返回清理函數
  return () => {
    clearInterval(intervalId);
    console.log('🛑 自動儲存已停止');
  };
};

/**
 * 匯出資料為 JSON 檔案
 */
export const exportToFile = (state: Partial<RootStore>): void => {
  try {
    const dataToExport: any = {};
    
    PERSISTABLE_FIELDS.forEach(field => {
      if (field in state) {
        dataToExport[field] = (state as any)[field];
      }
    });

    const exportData = {
      version: '1.0',
      exportTime: new Date().toISOString(),
      appName: 'Photovoltaic Data Manager',
      data: dataToExport
    };

    const blob = new Blob(
      [JSON.stringify(exportData, null, 2)], 
      { type: 'application/json' }
    );
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `photovoltaic-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log('✓ 資料已匯出');
  } catch (error) {
    console.error('匯出失敗:', error);
  }
};

/**
 * 從 JSON 檔案匯入資料
 */
export const importFromFile = (file: File): Promise<Partial<RootStore> | null> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importData = JSON.parse(content);
        
        // 檢查格式
        if (!importData.version || !importData.data) {
          throw new Error('檔案格式不正確');
        }

        // 還原日期
        const restoredData = restoreDates(importData.data);
        
        console.log('✓ 資料已匯入');
        console.log('  匯出時間:', importData.exportTime);
        
        resolve(restoredData);
      } catch (error) {
        console.error('匯入失敗:', error);
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error('讀取檔案失敗'));
    };
    
    reader.readAsText(file);
  });
};

/**
 * 檢查儲存空間使用情況
 */
export const checkStorageUsage = (): { used: number; available: number; percentage: number } | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const usedBytes = stored ? new Blob([stored]).size : 0;
    const usedKB = Math.round(usedBytes / 1024);
    
    // localStorage 通常有 5-10MB 限制，這裡假設 5MB
    const availableKB = 5 * 1024;
    const percentage = Math.round((usedKB / availableKB) * 100);

    console.log(`💾 儲存空間: ${usedKB} KB / ${availableKB} KB (${percentage}%)`);
    
    return {
      used: usedKB,
      available: availableKB,
      percentage
    };
  } catch (error) {
    console.error('檢查儲存空間失敗:', error);
    return null;
  }
};