// src/grid/render/TableGrid.tsx
import React, { useMemo } from 'react';
import { TableInstance, TableDefinition } from '@/types/tables';
import { TableHeader } from './TableHeader';
import { TableCell } from './TableCell';
import { useStore } from '@/store';
import { 
  acPanelTableDefinition, 
  dcInverterTableDefinition, 
  dcSamplingTableDefinition, 
  raSamplingTableDefinition, 
  viTableDefinition, 
  vrTableDefinition 
} from '@/types/tables';

interface TableGridProps {
  table: TableInstance;
  highlightedRowIndices?: number[];
}

// 建立定義檔對照表，用於強制使用最新的程式碼定義
const DEFINITION_MAP: Record<string, TableDefinition> = {
  acPanel: acPanelTableDefinition,
  dcInverter: dcInverterTableDefinition,
  dcSampling: dcSamplingTableDefinition,
  raSampling: raSamplingTableDefinition,
  voltageCurrentTest: viTableDefinition,
  voltageResistanceTest: vrTableDefinition
};

export const TableGrid: React.FC<TableGridProps> = ({ table, highlightedRowIndices }) => {
  const rPairEnabled = useStore(state => state.rPairMode.enabled);
  const highlightedRowSet = useMemo(
    () => new Set(highlightedRowIndices ?? []),
    [highlightedRowIndices]
  );

  // 1. 優先使用程式碼中的最新定義 (Live Definition)，解決 LocalStorage 舊定義殘留問題
  // 如果找不到對應類型的定義，才回退使用 table 實例中的定義
  const definition = DEFINITION_MAP[table.tableType] || table.definition;

  if (!definition) {
    return <div className="p-4 text-gray-500">表格定義未載入</div>;
  }

  // 2. 使用 useMemo 對 Header 欄位依照 index 進行排序
  const headerFields = useMemo(() => {
    if (!definition.headerFields) return [];
    return [...definition.headerFields].sort((a, b) => a.index - b.index);
  }, [definition]);

  // 3. 使用 useMemo 對 Body 欄位依照 index 進行排序
  const bodyFields = useMemo(() => {
    if (!definition.bodyFields) return [];
    return [...definition.bodyFields].sort((a, b) => a.index - b.index);
  }, [definition]);

  return (
    <div className="flex flex-col">
      {/* Header Fields - 使用 TableCell */}
      {headerFields && headerFields.length > 0 && (
        <div className="header-compact-container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {headerFields.map((field) => {
              const cellValue = table.headerData?.[field.key] || { 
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
                      tableId={table.id}
                      tableType={table.tableType}
                      section="header"
                      rowIndex={0}
                      colIndex={field.index}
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
      )}

      {/* Body Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="table-header-cell px-3 py-2 text-center w-12">#</th>
              {bodyFields.map((field) => (
                <TableHeader key={field.key} field={field} />
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {table.bodyData.map((rowData, rowIndex) => {
              const isHighlighted = highlightedRowSet.has(rowIndex);
              const rowClassName = isHighlighted
                ? 'sampling-highlight-row'
                : (rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50');

              return (
                <tr
                  key={rowIndex}
                  className={rowClassName}
                >
                  <td className={`table-cell px-2 py-1 text-center text-xs font-medium ${isHighlighted ? 'sampling-highlight-index' : 'text-gray-500'}`}>
                    {rowIndex + 1}
                  </td>
                  
                  {bodyFields.map((field) => {
                    const isRPairField = rPairEnabled && 
                      (field.key === 'rPlus' || field.key === 'rMinus');
                    
                    return (
                      <TableCell
                        key={field.key}
                        tableId={table.id}
                        tableType={table.tableType}
                        section="body"
                        rowIndex={rowIndex}
                        colIndex={field.index}
                        field={field}
                        value={rowData[field.key] || { rawValue: null, formattedText: '', isGhost: true }}
                        isRPairMode={isRPairField}
                      />
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
