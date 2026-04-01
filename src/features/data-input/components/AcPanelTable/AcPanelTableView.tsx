// src/features/data-input/components/AcPanelTable/AcPanelTableView.tsx
import React from 'react';
import { TableInstance } from '@/types/tables';
import { TableGrid } from '@/grid/render/TableGrid';
import { TableCopyButton } from '@/ui';

interface AcPanelTableViewProps {
  table: TableInstance;
}

export const AcPanelTableView: React.FC<AcPanelTableViewProps> = ({ table }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-gray-700">
          {table.definition?.label || 'AC 箱表'}
        </h3>
        <TableCopyButton tableId={table.id} />
      </div>

      <div className="overflow-x-auto">
        <TableGrid table={table} />
      </div>
    </div>
  );
};
