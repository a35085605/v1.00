// src/grid/render/TableFooter.tsx
import React from 'react';
import { Plus, Copy, Trash2 } from 'lucide-react';
import { useStore } from '@/store';
import { Button } from '@/ui';

interface FooterConfig {
  showAddRowButton?: boolean;
  showCopyButton?: boolean;
  showDeleteButton?: boolean;
}

interface TableFooterProps {
  tableId: string;
  config?: FooterConfig;
}

export const TableFooter: React.FC<TableFooterProps> = ({ 
  tableId, 
  config = { showAddRowButton: true, showCopyButton: true }
}) => {
  const addRow = useStore(state => state.addRow);
  const removeDcInverterTable = useStore(state => state.removeDcInverterTable);

  if (!config.showAddRowButton && !config.showCopyButton && !config.showDeleteButton) {
    return null;
  }

  return (
    <div className="table-section table-section-footer px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
      {config.showAddRowButton && (
        <Button variant="outline" size="sm" onClick={() => addRow(tableId)}>
          <Plus className="w-4 h-4 mr-1" />
          新增列
        </Button>
      )}

      <div className="flex items-center space-x-2">
        {config.showCopyButton && (
          <Button variant="ghost" size="sm" title="複製表格">
            <Copy className="w-4 h-4" />
          </Button>
        )}
        {config.showDeleteButton && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (window.confirm('確定要刪除此表格嗎？')) {
                removeDcInverterTable(tableId);
              }
            }}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            title="刪除表格"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
};