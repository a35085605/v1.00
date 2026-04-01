// src/application/AppShell.tsx
import React, { useEffect, useCallback, useRef } from 'react';
import { Tabs } from '@/ui';
import { Toolbar } from '@/features/toolbar/Toolbar';
import { ImageViewer } from '@/features/image-viewer';
import { ContextMenu } from '@/features/context-menu/ContextMenu';
import { DataInputTab } from '@/features/data-input';
import { DCSamplingTab } from '@/features/dc-sampling';
import { RASamplingTab } from '@/features/ra-sampling';
import { VITestTab } from '@/features/voltage-current-test';
import { VRTestTab } from '@/features/voltage-resistance-test';
import { useAppStore } from '@/store/appStore';
import { useStore } from '@/store';
import { useKeyboardRouter } from '@/hooks/keyboard/useKeyboardRouter';
import { useGlobalHotkeys } from '@/hooks/keyboard/useGlobalHotkeys';

const AppShell: React.FC = () => {
  const { activeTab, tabs, setActiveTab } = useAppStore();
  const hideContextMenu = useStore(state => state.hideContextMenu);
  const contextMenuVisible = useStore(state => state.contextMenu.isVisible);
  
  // ✅ 修復：使用 useRef 穩定函數引用
  const updateDCSamplingFromDCInverterRef = useRef(
    useStore.getState().updateDCSamplingFromDCInverter
  );
  const updateRASamplingFromDCInverterRef = useRef(
    useStore.getState().updateRASamplingFromDCInverter
  );
  const updateVIVRTablesRef = useRef(
    useStore.getState().updateVIVRTables
  );

  // ✅ 修復：同步更新 ref
  useEffect(() => {
    updateDCSamplingFromDCInverterRef.current = useStore.getState().updateDCSamplingFromDCInverter;
    updateRASamplingFromDCInverterRef.current = useStore.getState().updateRASamplingFromDCInverter;
    updateVIVRTablesRef.current = useStore.getState().updateVIVRTables;
  });

  useKeyboardRouter();
  useGlobalHotkeys();

  // ✅ 修復：只依賴 activeTab，函數從 ref 取得
  useEffect(() => {
    console.log(`📍 切換至 Tab ${activeTab}: ${tabs[activeTab]?.name}`);
    
    switch (activeTab) {
      case 1: // DC 抽驗區
        console.log('🔄 更新 DC 抽驗表格');
        updateDCSamplingFromDCInverterRef.current();
        break;
      
      case 2: // RA 區
        console.log('🔄 更新 RA 抽驗表格');
        updateRASamplingFromDCInverterRef.current();
        break;
      
      case 3: // 電壓電流測試區
        console.log('🔄 更新 VI 測試表格');
        updateVIVRTablesRef.current();
        break;
      
      case 4: // 電壓阻抗測試區
        console.log('🔄 更新 VR 測試表格');
        updateVIVRTablesRef.current();
        break;
      
      default:
        // 資料輸入區不需要更新
        break;
    }
  }, [activeTab, tabs]); // ✅ 只依賴 activeTab 和 tabs

  // ✅ 修復：使用 useCallback 並穩定依賴
  const handleDocumentClick = useCallback((e: MouseEvent) => {
    if (!contextMenuVisible) return;
    
    const target = e.target as HTMLElement;
    if (!target.closest('.context-menu')) {
      hideContextMenu();
    }
  }, [contextMenuVisible, hideContextMenu]);

  // ✅ 優化：只在選單顯示時監聽
  useEffect(() => {
    if (!contextMenuVisible) return;
    
    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, [handleDocumentClick, contextMenuVisible]);

  // ✅ 優化：防止預設的右鍵選單（只在表格儲存格上）
  useEffect(() => {
    const preventDefaultContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      if (target.closest('.table-cell')) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', preventDefaultContextMenu, { capture: true });
    return () => document.removeEventListener('contextmenu', preventDefaultContextMenu, { capture: true });
  }, []);

  // 渲染當前 Tab 的內容
  const renderTabContent = () => {
    switch (activeTab) {
      case 0: // 資料輸入區
        return (
          <>
            <ImageViewer />
            <div className="flex-1 flex flex-col overflow-hidden">
              <DataInputTab />
            </div>
          </>
        );
      
      case 1: // DC 抽驗區
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <DCSamplingTab />
          </div>
        );
      
      case 2: // RA 區
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <RASamplingTab />
          </div>
        );
      
      case 3: // 電壓電流測試區
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <VITestTab />
          </div>
        );
      
      case 4: // 電壓阻抗測試區
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <VRTestTab />
          </div>
        );
      
      default:
        return (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-lg font-medium mb-2">{tabs[activeTab]?.name}</div>
              <div>此功能尚未實作</div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
      
      {activeTab === 0 && <Toolbar />}
      
      <main className="flex-1 flex overflow-hidden">
        {renderTabContent()}
      </main>
      
      <ContextMenu />
    </div>
  );
};

export { AppShell };