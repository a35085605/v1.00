// src/features/data-input/components/DataInputTab.tsx
import React, { useEffect, useMemo } from 'react';
import { AcPanelTableView } from './AcPanelTable/AcPanelTableView';
import { DCInverterTableView } from './DCInverterTable/DCInverterTableView';
import { useStore } from '@/store';

export const DataInputTab: React.FC = () => {
  const acPanel = useStore(state => state.acPanel);
  const dcInverterTables = useStore(state => state.dcInverterTables);
  const initializeAcPanel = useStore(state => state.initializeAcPanel);
  const addDcInverterTable = useStore(state => state.addDcInverterTable);
  const samplingSources = useStore(state => state.samplingSources);

  const highlightedRowByTableId = useMemo(() => {
    const map = new Map<string, number[]>();
    for (const source of samplingSources) {
      const rows = map.get(source.tableId) ?? [];
      rows.push(source.rowIndex);
      map.set(source.tableId, rows);
    }
    return map;
  }, [samplingSources]);

  useEffect(() => {
    if (!acPanel) {
      initializeAcPanel();
    }
  }, [acPanel, initializeAcPanel]);

  return (
    <div className="h-full overflow-y-auto custom-scrollbar bg-gray-50 p-4">
      <div className="space-y-5">
        {acPanel && <AcPanelTableView table={acPanel} />}

        {dcInverterTables.map((table) => (
          <DCInverterTableView
            key={table.id}
            table={table}
            highlightedRowIndices={highlightedRowByTableId.get(table.id) ?? []}
          />
        ))}

        {dcInverterTables.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">尚無 DC&INV 表格</p>
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              onClick={addDcInverterTable}
            >
              新增第一個 DC&INV 表格
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
