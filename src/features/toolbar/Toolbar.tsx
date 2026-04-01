// src/features/toolbar/Toolbar.tsx
import React, { useRef } from 'react';
import { SmartDecimalToggle } from './components/SmartDecimalToggle';
import { RPairToggle } from './components/RPairToggle';
import { EnterMovesDownToggle } from './components/EnterMovesDownToggle';
import { Button } from '@/ui';
import { 
  FolderOpen, 
  Download, 
  Upload, 
  Plus, 
  Settings,
  Save,
  Trash2
} from 'lucide-react';
import { useStore } from '@/store';
import { TableConfigurator } from './components/TableConfigurator';
import { 
  exportToFile, 
  importFromFile, 
  saveStore,
  clearStore,
  checkStorageUsage 
} from '@/store/persistence';

export const Toolbar: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  
  const setFolderHandle = useStore(state => state.setFolderHandle);
  const setImages = useStore(state => state.setImages);
  const addDcInverterTable = useStore(state => state.addDcInverterTable);
  const isTableConfiguratorOpen = useStore(state => state.isTableConfiguratorOpen);
  const setTableConfiguratorOpen = useStore(state => state.setTableConfiguratorOpen);

  // ============================================
  // 圖片資料夾綁定
  // ============================================
  const handleOpenFolder = async () => {
    try {
      if ('showDirectoryPicker' in window) {
        const dirHandle = await (window as any).showDirectoryPicker();
        setFolderHandle(dirHandle);
        
        const images: string[] = [];
        for await (const entry of dirHandle.values()) {
          if (entry.kind === 'file' && /\.(jpg|jpeg|png|webp|bmp)$/i.test(entry.name)) {
            const file = await entry.getFile();
            const url = URL.createObjectURL(file);
            images.push(url);
          }
        }
        
        images.sort((a, b) => {
          const nameA = a.split('/').pop() || '';
          const nameB = b.split('/').pop() || '';
          return nameA.localeCompare(nameB);
        });
        
        setImages(images);
      } else {
        fileInputRef.current?.click();
      }
    } catch (error) {
      console.error('開啟資料夾失敗:', error);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const images: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (/\.(jpg|jpeg|png|webp|bmp)$/i.test(file.name)) {
        const url = URL.createObjectURL(file);
        images.push(url);
      }
    }
    setImages(images);
  };

  // ============================================
  // 手動儲存
  // ============================================
  const handleManualSave = () => {
    const success = saveStore(useStore.getState());
    if (success) {
      alert('✓ 資料已儲存');
      checkStorageUsage();
    } else {
      alert('✗ 儲存失敗');
    }
  };

  // ============================================
  // 匯出資料
  // ============================================
  const handleExport = () => {
    try {
      // ✨ 匯出前先更新所有 derived 表格
      console.log('🔄 匯出前更新所有 derived 表格...');
      
      const state = useStore.getState();
      
      // 更新 DC 抽驗表格
      state.updateDCSamplingFromDCInverter();
      
      // 更新 RA 抽驗表格
      state.updateRASamplingFromDCInverter();
      
      // 更新 VI/VR 測試表格
      state.updateVIVRTables();
      
      console.log('✅ 所有 derived 表格已更新');
      
      // 延遲匯出，確保更新完成
      setTimeout(() => {
        exportToFile(useStore.getState());
        alert('✓ 資料已匯出為 JSON 檔案');
      }, 100);
    } catch (error) {
      console.error('匯出失敗:', error);
      alert('✗ 匯出失敗');
    }
  };

  // ============================================
  // 匯入資料
  // ============================================
  const handleImport = async () => {
    importInputRef.current?.click();
  };

  const handleImportFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await importFromFile(file);
      
      if (!data) {
        alert('✗ 匯入失敗：檔案格式不正確');
        return;
      }

      const confirmed = window.confirm(
        '匯入資料將覆蓋目前的工作內容。\n\n確定要繼續嗎？'
      );

      if (confirmed) {
        useStore.setState(data as any);
        alert('✓ 資料已匯入');
        
        // 重新初始化必要的資料
        const state = useStore.getState();
        if (!state.acPanel) {
          state.initializeAcPanel();
        }
      }
    } catch (error) {
      console.error('匯入失敗:', error);
      alert('✗ 匯入失敗');
    }

    // 清除 input
    e.target.value = '';
  };

  // ============================================
  // 清除所有資料
  // ============================================
  const handleClearAll = () => {
    const confirmed = window.confirm(
      '⚠️ 警告：此操作將清除所有資料（包括已儲存的資料）\n\n' +
      '建議先匯出資料備份。\n\n' +
      '確定要繼續嗎？'
    );

    if (confirmed) {
      const doubleConfirm = window.confirm(
        '再次確認：真的要清除所有資料嗎？'
      );

      if (doubleConfirm) {
        clearStore();
        window.location.reload();
      }
    }
  };

  // ============================================
  // 檢查儲存空間
  // ============================================
  const handleCheckStorage = () => {
    const usage = checkStorageUsage();
    if (usage) {
      alert(
        `💾 儲存空間使用情況\n\n` +
        `已使用: ${usage.used} KB\n` +
        `總容量: ${usage.available} KB\n` +
        `使用率: ${usage.percentage}%`
      );
    }
  };

  return (
    <>
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
        {/* 左側：模式切換 */}
        <div className="flex items-center space-x-4">
          <SmartDecimalToggle />
          <div className="h-6 w-px bg-gray-300" />
          <RPairToggle />
          <div className="h-6 w-px bg-gray-300" />
          <EnterMovesDownToggle /> {/* ✨ Add Toggle */}
          <div className="h-6 w-px bg-gray-300 flex-shrink-0" />

          <Button 
            variant="outline" 
            size="sm"
            onClick={handleOpenFolder}
          >
            <FolderOpen className="w-4 h-4 mr-2" />
            綁定圖片資料夾
          </Button>
          
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={handleFileSelect}
            // @ts-ignore
            webkitdirectory=""
            directory=""
          />
        </div>

        {/* 右側：操作按鈕 */}
        <div className="flex items-center space-x-2">
          {/* 新增表格 */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={addDcInverterTable}
            title="新增 DC&INV 表格 (Ctrl+Shift+Enter)"
          >
            <Plus className="w-4 h-4 mr-2" />
            新增表格
          </Button>

          {/* 表格配置 */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setTableConfiguratorOpen(true)}
            title="設定表格數量與行數"
          >
            <Settings className="w-4 h-4 mr-2" />
            表格配置
          </Button>
          
          <div className="h-6 w-px bg-gray-300 mx-2" />
          
          {/* 手動儲存 */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleManualSave}
            title="立即儲存資料"
          >
            <Save className="w-4 h-4 mr-2" />
            儲存
          </Button>

          {/* 匯入 */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleImport}
            title="從 JSON 檔案匯入資料"
          >
            <Upload className="w-4 h-4 mr-2" />
            匯入
          </Button>

          {/* 匯出 */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleExport}
            title="匯出資料為 JSON 檔案"
          >
            <Download className="w-4 h-4 mr-2" />
            匯出
          </Button>

          <div className="h-6 w-px bg-gray-300 mx-2" />

          {/* 清除所有資料 */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleClearAll}
            title="清除所有資料（危險操作）"
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            清除
          </Button>
        </div>
      </div>

      {/* Hidden import input */}
      <input
        ref={importInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImportFileSelect}
      />

      {/* Table Configurator Modal */}
      <TableConfigurator 
        isOpen={isTableConfiguratorOpen}
        onClose={() => setTableConfiguratorOpen(false)}
      />
    </>
  );
};