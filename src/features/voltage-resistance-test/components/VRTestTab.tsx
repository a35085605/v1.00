// src/features/voltage-resistance-test/components/VRTestTab.tsx
import React, { useEffect } from 'react';
import { useStore, useVIVR } from '@/store';
import { TableGrid } from '@/grid/render/TableGrid';
import { TableCopyButton } from '@/ui';

export const VRTestTab: React.FC = () => {
  const { vrTables, initializeVIVRTables } = useVIVR();
  const dcInverterTables = useStore(state => state.dcInverterTables);

  useEffect(() => {
    if (dcInverterTables.length > 0 && vrTables.length === 0) {
      initializeVIVRTables();
    }
  }, [dcInverterTables, vrTables, initializeVIVRTables]);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold text-gray-800">電壓電阻量測表 (Excel)</h2>
          <span className="text-sm text-gray-500">
            {vrTables.length} 張表
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {dcInverterTables.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-gray-500 mb-2">請先建立 DC&INV 表格</p>
              <p className="text-sm text-gray-400">可回到資料輸入頁新增 DC&INV 表格</p>
            </div>
          </div>
        ) : vrTables.length > 0 ? (
          <div className="space-y-5">
            {vrTables.map((table) => (
              <div key={table.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700">
                      {table.headerData?.panelName?.formattedText || '未命名箱體'} - VR 量測
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {table.bodyData.length} 列
                    </p>
                  </div>
                  <TableCopyButton tableId={table.id} />
                </div>

                <div className="overflow-x-auto">
                  <TableGrid table={table} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">載入中...</p>
          </div>
        )}
      </div>
    </div>
  );
};
