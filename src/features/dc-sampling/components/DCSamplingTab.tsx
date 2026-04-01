// src/features/dc-sampling/components/DCSamplingTab.tsx
import React, { useEffect, useState } from 'react';
import { RefreshCw, Info } from 'lucide-react';
import { useStore } from '@/store';
import { TableGrid } from '@/grid/render/TableGrid';
import { TableCopyButton } from '@/ui';

export const DCSamplingTab: React.FC = () => {
  const dcSamplingTable = useStore(state => state.dcSamplingTable);
  const lastSamplingTime = useStore(state => state.lastSamplingTime);
  const initializeDCSampling = useStore(state => state.initializeDCSampling);
  const resampleDCSampling = useStore(state => state.resampleDCSampling);
  const dcInverterTables = useStore(state => state.dcInverterTables);
  const samplingSeed = useStore(state => state.samplingSeed);
  const setSamplingSeed = useStore(state => state.setSamplingSeed);

  const [showInfo, setShowInfo] = useState(false);
  const [seedInput, setSeedInput] = useState(String(samplingSeed));

  useEffect(() => {
    if (!dcSamplingTable) {
      initializeDCSampling();
    }
  }, [dcSamplingTable, initializeDCSampling]);

  useEffect(() => {
    setSeedInput(String(samplingSeed));
  }, [samplingSeed]);

  const handleResample = () => {
    resampleDCSampling();
  };

  const applySeed = () => {
    const parsed = Number.parseInt(seedInput, 10);
    if (!Number.isFinite(parsed)) return;
    setSamplingSeed(parsed);
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold text-gray-800">DC 抽驗表</h2>
          {lastSamplingTime && (
            <span className="text-sm text-gray-500">
              最後更新: {lastSamplingTime.toLocaleTimeString()}
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-600">Seed</label>
            <input
              type="number"
              value={seedInput}
              onChange={(e) => setSeedInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  applySeed();
                }
              }}
              className="w-36 px-2 py-1.5 text-sm border border-gray-300 rounded-md"
            />
            <button
              onClick={applySeed}
              className="px-3 py-1.5 text-sm bg-gray-700 text-white rounded-md hover:bg-gray-800 transition-colors"
            >
              套用
            </button>
          </div>

          <button
            onClick={() => setShowInfo(!showInfo)}
            className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors flex items-center space-x-1"
          >
            <Info className="w-4 h-4" />
            <span>說明</span>
          </button>

          <button
            onClick={handleResample}
            disabled={dcInverterTables.length === 0}
            className="px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>重新抽驗</span>
          </button>
        </div>
      </div>

      {showInfo && (
        <div className="mx-4 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="text-sm font-semibold text-blue-800 mb-2">抽驗規則說明</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>每次會從 DC&INV 表格中重新抽樣。</li>
            <li>字串名稱格式為箱體名稱加序號，例如 A-01-2。</li>
            <li>抽驗電阻取自 R+ 欄位。</li>
            <li>可透過 Seed 固定抽驗結果。</li>
          </ul>
        </div>
      )}

      <div className="flex-1 overflow-auto p-4">
        {dcInverterTables.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-gray-500 mb-2">請先建立 DC&INV 表格，再進行抽驗。</p>
              <p className="text-sm text-gray-400">可回到資料輸入頁新增 DC&INV 表格。</p>
            </div>
          </div>
        ) : dcSamplingTable ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-4">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-3">
              <h3 className="text-sm font-medium text-gray-700">
                {dcSamplingTable.definition?.label || 'DC 抽驗表'}
              </h3>
              <TableCopyButton tableId={dcSamplingTable.id} />
            </div>
            <TableGrid table={dcSamplingTable} />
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
