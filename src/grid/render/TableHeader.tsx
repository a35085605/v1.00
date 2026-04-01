// src/grid/render/TableHeader.tsx
import React from 'react';
import { ColumnDefinition } from '@/types/tables';

interface TableHeaderProps {
  field: ColumnDefinition;
}

export const TableHeader: React.FC<TableHeaderProps> = ({ field }) => {
  return (
    <th className="table-header-cell px-3 py-2 text-left">
      <div className="flex flex-col">
        <span className="font-medium">{field.label}</span>
        {field.unit && (
          <span className="text-xs text-gray-500 font-normal">({field.unit})</span>
        )}
      </div>
    </th>
  );
};