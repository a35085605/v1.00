// src/features/toolbar/components/TableConfigurator.tsx
import React, { useState, useEffect } from 'react';
import { useStore } from '@/store';
import { Modal, Button } from '@/ui';
import { Trash2, Plus } from 'lucide-react';

interface TableConfiguratorProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TableConfigItem {
  id: string;
  rows: string;
  panelName: string; // 新增箱體名稱欄位
}

export const TableConfigurator: React.FC<TableConfiguratorProps> = ({ isOpen, onClose }) => {
  const dcInverterTables = useStore(state => state.dcInverterTables);
  const addDcInverterTable = useStore(state => state.addDcInverterTable);
  const removeDcInverterTable = useStore(state => state.removeDcInverterTable);
  const setDcInverterTableRows = useStore(state => state.setDcInverterTableRows);
  const updateCellValue = useStore(state => state.updateCellValue); // 引入更新 Cell 的 action

  const [tableConfigs, setTableConfigs] = useState<TableConfigItem[]>([]);

  // 初始化資料
  useEffect(() => {
    if (isOpen) {
      if (dcInverterTables.length > 0) {
        setTableConfigs(
          dcInverterTables.map(t => ({
            id: t.id,
            rows: t.bodyData.length.toString(),
            // 從 headerData 獲取箱體名稱，如果沒有則給空字串
            panelName: t.headerData?.['panelName']?.formattedText || ''
          }))
        );
      } else {
        setTableConfigs([{ id: 'new-0', rows: '1', panelName: '1' }]);
      }
    }
  }, [isOpen, dcInverterTables]);

  const handleRowCountChange = (index: number, value: string) => {
    // ✨ 修改：編輯過程中允許空字串或任意數字（包括0），不做嚴格限制
    // 這樣使用者可以使用 Backspace 清空後重新輸入
    if (value === '' || /^\d+$/.test(value)) {
      const newConfigs = [...tableConfigs];
      newConfigs[index].rows = value;
      setTableConfigs(newConfigs);
    }
  };

  const handlePanelNameChange = (index: number, value: string) => {
    const newConfigs = [...tableConfigs];
    newConfigs[index].panelName = value;
    setTableConfigs(newConfigs);
  };

  const handleRowCountBlur = (index: number) => {
    const newConfigs = [...tableConfigs];
    const value = newConfigs[index].rows;
    const numValue = parseInt(value, 10);
    
    // ✨ 修改：僅在 Blur 時驗證並校正
    // 如果是空字串、0 或非數字，則重置為 1
    if (value === '' || isNaN(numValue) || numValue < 1) {
      newConfigs[index].rows = '1';
      setTableConfigs(newConfigs);
    } else {
      // 移除前導零等格式化
      newConfigs[index].rows = numValue.toString();
      setTableConfigs(newConfigs);
    }
  };

  const handleAddTable = () => {
    const nextIndex = tableConfigs.length + 1;
    setTableConfigs([
      ...tableConfigs,
      { 
        id: `new-${Date.now()}`, 
        rows: '1',
        panelName: `${nextIndex}` // 預設名稱為序號
      }
    ]);
  };

  const handleRemoveTable = (index: number) => {
    if (tableConfigs.length <= 1) {
      return; 
    }
    const newConfigs = [...tableConfigs];
    newConfigs.splice(index, 1);
    setTableConfigs(newConfigs);
  };

  const handleSave = () => {
    const currentTableCount = dcInverterTables.length;
    const targetTableCount = tableConfigs.length;

    // 1. 調整表格數量 (新增或刪除)
    if (targetTableCount > currentTableCount) {
      const diff = targetTableCount - currentTableCount;
      for (let i = 0; i < diff; i++) {
        addDcInverterTable();
      }
    } else if (targetTableCount < currentTableCount) {
      const diff = currentTableCount - targetTableCount;
      const tablesToRemove = dcInverterTables.slice(-diff);
      tablesToRemove.forEach(table => removeDcInverterTable(table.id));
    }

    // 2. 更新每個表格的行數和名稱
    // 使用 setTimeout 讓 React 狀態更新後再執行屬性設定
    setTimeout(() => {
      const updatedTables = useStore.getState().dcInverterTables;
      
      tableConfigs.forEach((config, index) => {
        if (index < updatedTables.length) {
          const tableId = updatedTables[index].id;
          
          // 更新行數 - 這裡再做一次防呆，確保不會傳入 0
          const rowCount = Math.max(1, parseInt(config.rows, 10) || 1);
          setDcInverterTableRows(tableId, rowCount);

          // 更新箱體名稱 (Panel Name)
          // 注意：這裡直接呼叫 updateCellValue 更新 Header
          if (config.panelName !== updatedTables[index].headerData?.['panelName']?.formattedText) {
            updateCellValue(tableId, 'header', 0, 'panelName', config.panelName);
          }
        }
      });
    }, 50);

    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="設定 DC&INV 表格" 
      size="lg"
      closeOnOverlayClick={false} // 禁止點擊外部關閉
    >
      <div className="space-y-4">
        
        {/* 表格標頭 - DataGrid Style */}
        <div className="grid grid-cols-[60px_1fr_120px_40px] gap-3 px-3 py-2 bg-gray-100 rounded-t-lg text-sm font-semibold text-gray-600 border-b border-gray-200">
          <div className="flex items-center justify-center">#</div>
          <div className="flex items-center">箱體名稱 (Header)</div>
          <div className="flex items-center">列數 (Rows)</div>
          <div className="flex items-center"></div>
        </div>

        {/* 表格列表容器 */}
        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
          <div className="space-y-2">
            {tableConfigs.map((config, index) => (
              <div 
                key={config.id} // 使用 id 作為 key，避免輸入焦點跑掉
                className="grid grid-cols-[60px_1fr_120px_40px] gap-3 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors items-center"
              >
                {/* 1. 表格 Index (唯讀) */}
                <div className="flex items-center justify-center">
                  <span className="w-8 h-8 flex items-center justify-center bg-gray-200 text-gray-700 rounded-full text-sm font-bold">
                    {index + 1}
                  </span>
                </div>

                {/* 2. 箱體名稱 (Header Data) */}
                <div>
                  <input
                    type="text"
                    value={config.panelName}
                    onChange={(e) => handlePanelNameChange(index, e.target.value)}
                    placeholder="輸入箱體名稱"
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* 3. 行數 (Row Count) */}
                <div className="flex items-center">
                  <input
                    type="text" // 使用 text 類型以支援空字串
                    inputMode="numeric"
                    value={config.rows}
                    onChange={(e) => handleRowCountChange(index, e.target.value)}
                    onBlur={() => handleRowCountBlur(index)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <span className="ml-2 text-xs text-gray-500 whitespace-nowrap">行</span>
                </div>

                {/* 4. 刪除按鈕 */}
                <div className="flex justify-end">
                  <button
                    onClick={() => handleRemoveTable(index)}
                    disabled={tableConfigs.length <= 1}
                    className="p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    title={tableConfigs.length <= 1 ? '至少需要保留一個表格' : '刪除此表格'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 新增表格按鈕 */}
        <div className="flex justify-center pt-2 border-t border-gray-200">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddTable}
            className="w-full border-dashed border-gray-400 hover:border-blue-500 hover:bg-blue-50 text-gray-600 hover:text-blue-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            新增表格
          </Button>
        </div>

        {/* 底部按鈕 */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-200">
          <div className="text-sm text-gray-500">
            共 {tableConfigs.length} 個表格，
            總計 {tableConfigs.reduce((sum, c) => sum + (parseInt(c.rows, 10) || 1), 0)} 行
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={onClose}>
              取消
            </Button>
            <Button variant="primary" onClick={handleSave}>
              套用設定
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};