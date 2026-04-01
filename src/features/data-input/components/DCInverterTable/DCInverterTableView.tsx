// src/features/data-input/components/DCInverterTable/DCInverterTableView.tsx
import React from 'react';
import { TableInstance } from '@/types/tables';
import { TableGrid } from '@/grid/render/TableGrid';
import { DCInverterTableHeader } from './DCInverterTableHeader';
import { DCInverterTableFooter } from './DCInverterTableFooter';

interface DCInverterTableViewProps {
  table: TableInstance;
  highlightedRowIndices?: number[];
}

export const DCInverterTableView: React.FC<DCInverterTableViewProps> = ({
  table,
  highlightedRowIndices
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* 表格標題與控制 */}
      <DCInverterTableHeader 
        table={table}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      />

      {/* 表格內容 */}
      {!isCollapsed && (
        <>
          <div className="overflow-x-auto">
            <TableGrid table={table} highlightedRowIndices={highlightedRowIndices} />
          </div>
          
          {/* 表格頁腳 */}
          <DCInverterTableFooter table={table} />
        </>
      )}
    </div>
  );
};
