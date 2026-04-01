// src/grid/render/DataGrid.tsx
import React from 'react';
import { DataGrid as DataGridType, SectionType } from '@/types/tables';
import { TableCell } from './TableCell';
import { useStore } from '@/store';

interface DataGridProps {
  tableId: string;
  tableType: string;
  section: SectionType;
  dataGrid: DataGridType;
  showRowNumbers?: boolean;
  showColumnHeaders?: boolean;
  isCompactLayout?: boolean;  // Header 使用緊湊佈局
}

export const DataGrid: React.FC<DataGridProps> = ({
  tableId,
  tableType,
  section,
  dataGrid,
  showRowNumbers = false,
  showColumnHeaders = true,
  isCompactLayout = false
}) => {
  const rPairEnabled = useStore(state => state.rPairMode.enabled);
  const { fields, rows } = dataGrid;

  // 緊湊佈局（用於 Header Section）
  if (isCompactLayout) {
    return (
      <div className="header-compact-container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fields.map((field, colIndex) => {
            const cellValue = rows[0]?.[field.key] || {
              rawValue: null,
              formattedText: '',
              isGhost: true
            };

            return (
              <div key={field.key} className="flex items-center space-x-3">
                <label className="header-field-label">
                  {field.label}
                  {field.unit && <span className="unit">({field.unit})</span>}
                </label>
                <div className="flex-1">
                  <TableCell
                    tableId={tableId}
                    tableType={tableType}
                    section={section}
                    rowIndex={0}
                    colIndex={colIndex}
                    field={field}
                    value={cellValue}
                    isCompactMode={true}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 標準表格佈局（用於 Body Section）
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        {showColumnHeaders && (
          <thead className="bg-gray-100">
            <tr>
              {showRowNumbers && (
                <th className="table-header-cell px-3 py-2 text-center w-12">#</th>
              )}
              {fields.map((field) => (
                <th key={field.key} className="table-header-cell px-3 py-2 text-left">
                  <div className="flex flex-col">
                    <span className="font-medium">{field.label}</span>
                    {field.unit && (
                      <span className="text-xs text-gray-500 font-normal">
                        ({field.unit})
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="bg-white divide-y divide-gray-200">
          {rows.map((rowData, rowIndex) => (
            <tr
              key={rowIndex}
              className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
            >
              {showRowNumbers && (
                <td className="table-cell px-2 py-1 text-center text-xs text-gray-500 font-medium">
                  {rowIndex + 1}
                </td>
              )}
              {fields.map((field, colIndex) => {
                const isRPairField = rPairEnabled &&
                  (field.key === 'rPlus' || field.key === 'rMinus');

                return (
                  <TableCell
                    key={field.key}
                    tableId={tableId}
                    tableType={tableType}
                    section={section}
                    rowIndex={rowIndex}
                    colIndex={colIndex}
                    field={field}
                    value={rowData[field.key] || { rawValue: null, formattedText: '', isGhost: true }}
                    isRPairMode={isRPairField}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};