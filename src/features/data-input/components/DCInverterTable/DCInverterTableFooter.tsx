// src/features/data-input/components/DCInverterTable/DCInverterTableFooter.tsx
import React from 'react';
import { TableInstance } from '@/types/tables';
import { useStore } from '@/store';
import { Plus, Copy, Trash2, Eraser } from 'lucide-react';
import { Button } from '@/ui';

interface DCInverterTableFooterProps {
  table: TableInstance;
}

export const DCInverterTableFooter: React.FC<DCInverterTableFooterProps> = ({ table }) => {
  const addRow = useStore(state => state.addRow);
  const removeDcInverterTable = useStore(state => state.removeDcInverterTable);

  const handleAddRow = () => {
    addRow(table.id);
  };

  const handleCopyTable = () => {
    console.log('複製表格:', table.id);
  };

  const handleClearTable = () => {
    console.log('清空表格:', table.id);
  };

  const handleDeleteTable = () => {
    if (window.confirm('確定要刪除此表格嗎？')) {
      removeDcInverterTable(table.id);
    }
  };

  return (
    <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
      <Button
        variant="outline"
        size="sm"
        onClick={handleAddRow}
      >
        <Plus className="w-4 h-4 mr-1" />
        新增列
      </Button>

      <div className="flex items-center space-x-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopyTable}
          title="複製表格到剪貼簿"
        >
          <Copy className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClearTable}
          title="清空表格"
        >
          <Eraser className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDeleteTable}
          title="刪除表格"
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};