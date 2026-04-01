// src/features/data-input/components/DCInverterTable/DCInverterTableHeader.tsx
import React from 'react';
import { TableInstance } from '@/types/tables';
import { ChevronDown, ChevronRight, GripVertical } from 'lucide-react';
import { TableCopyButton } from '@/ui';

interface DCInverterTableHeaderProps {
  table: TableInstance;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const DCInverterTableHeader: React.FC<DCInverterTableHeaderProps> = ({
  table,
  isCollapsed,
  onToggleCollapse
}) => {
  const panelName = table.headerData?.['panelName']?.formattedText || '未命名箱體';
  const groundResistance = table.headerData?.['groundResistance']?.formattedText || '';

  return (
    <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-3">
      <div className="flex items-center space-x-3 min-w-0">
        <button className="cursor-move text-gray-400 hover:text-gray-600" title="拖曳排序">
          <GripVertical className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleCollapse}
          className="text-gray-500 hover:text-gray-700"
          title={isCollapsed ? '展開表格' : '收合表格'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        <div className="flex items-center space-x-4 min-w-0">
          <h3 className="text-sm font-medium text-gray-700 truncate">
            {panelName}
          </h3>
          {groundResistance && (
            <span className="text-sm text-gray-500 whitespace-nowrap">
              接地電阻: {groundResistance}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-3 shrink-0">
        <div className="text-sm text-gray-500 whitespace-nowrap">
          {table.bodyData.length} 列
        </div>
        <TableCopyButton tableId={table.id} />
      </div>
    </div>
  );
};
