// src/grid/render/TableSection.tsx
import React from 'react';
import { TableSection as TableSectionType, SectionType } from '@/types/tables';
import { DataGrid } from './DataGrid';

interface TableSectionProps {
  tableId: string;
  tableType: string;
  section: TableSectionType;
  sectionType: SectionType;
}

export const TableSection: React.FC<TableSectionProps> = ({
  tableId,
  tableType,
  section,
  sectionType
}) => {
  // Footer Section 沒有 DataGrid
  if (sectionType === 'footer' || !section.dataGrid) {
    return null;
  }

  const isHeader = sectionType === 'header';

  return (
    <div className={`table-section table-section-${sectionType}`}>
      <DataGrid
        tableId={tableId}
        tableType={tableType}
        section={sectionType}
        dataGrid={section.dataGrid}
        showRowNumbers={!isHeader}
        showColumnHeaders={!isHeader}
        isCompactLayout={isHeader}
      />
    </div>
  );
};