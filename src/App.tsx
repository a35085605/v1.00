// src/App.tsx (更新版本，初始化持久化功能)
import React, { useEffect } from 'react';
import { AppShell } from '@/application';
import { useStore, enableAutoSave } from '@/store';
import { checkStorageUsage } from '@/store/persistence';
import './App.css';

const App: React.FC = () => {
  const initializeAcPanel = useStore(state => state.initializeAcPanel);
  const addDcInverterTable = useStore(state => state.addDcInverterTable);
  const acPanel = useStore(state => state.acPanel);
  const dcInverterTables = useStore(state => state.dcInverterTables);

  // ============================================
  // 初始化應用程式
  // ============================================
  useEffect(() => {
    console.log('🚀 應用程式啟動中...');

    // 1. 啟用自動儲存
    enableAutoSave();
    console.log('✓ 自動儲存已啟用');

    // 2. 檢查儲存空間
    checkStorageUsage();

    // 3. 初始化預設資料（如果沒有儲存資料）
    if (!acPanel) {
      console.log('初始化 AC Panel...');
      initializeAcPanel();
    } else {
      console.log('✓ AC Panel 已從儲存資料還原');
    }

    if (dcInverterTables.length === 0) {
      console.log('初始化 DC&INV 表格...');
      addDcInverterTable();
    } else {
      console.log(`✓ 已還原 ${dcInverterTables.length} 個 DC&INV 表格`);
    }

    console.log('✓ 應用程式初始化完成');

    // 顯示歡迎訊息
    const hasStoredData = acPanel !== null || dcInverterTables.length > 0;
    if (hasStoredData) {
      console.log('💡 已自動載入上次的工作狀態');
    }
  }, []);

  return <AppShell />;
};

export default App;