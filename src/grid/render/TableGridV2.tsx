// src/grid/render/TableGridV2.tsx
import React from 'react';
import { TableInstanceV2 } from '@/types/tables';
import { TableSection } from './TableSection';
import { TableFooter } from './TableFooter';

interface TableGridV2Props {
  table: TableInstanceV2;
}

export const TableGridV2: React.FC<TableGridV2Props> = ({ table }) => {
  if (!table.definition) {
    return <div className="p-4 text-gray-500">表格定義未載入</div>;
  }

  const { sections } = table;

  return (
    <div className="flex flex-col">
      {/* Header Section */}
      {sections.header?.dataGrid && (
        <TableSection
          tableId={table.id}
          tableType={table.tableType}
          section={sections.header}
          sectionType="header"
        />
      )}

      {/* Body Section */}
      {sections.body?.dataGrid && (
        <TableSection
          tableId={table.id}
          tableType={table.tableType}
          section={sections.body}
          sectionType="body"
        />
      )}

      {/* Footer Section (Buttons only) */}
      {sections.footer && (
        <TableFooter
          tableId={table.id}
          config={table.definition.footerSection}
        />
      )}
    </div>
  );
};