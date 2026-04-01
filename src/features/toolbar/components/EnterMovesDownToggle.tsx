// src/features/toolbar/components/EnterMovesDownToggle.tsx
import React from 'react';
import { useStore } from '@/store';
import { ArrowDown, CornerDownLeft } from 'lucide-react';

export const EnterMovesDownToggle: React.FC = () => {
  const enabled = useStore(state => state.enterMovesDownMode);
  const setEnabled = useStore(state => state.setEnterMovesDownMode);

  const handleToggle = () => {
    setEnabled(!enabled);
  };

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-700">Enter 行為:</span>
      <button
        onClick={handleToggle}
        className={`
          flex items-center space-x-1 px-3 py-1 text-sm font-medium rounded-md transition-colors
          ${enabled 
            ? 'text-blue-700 bg-blue-100 border border-blue-200' 
            : 'text-gray-600 bg-gray-100 border border-gray-200'
          }
          hover:opacity-80
        `}
        title={enabled ? "Enter 鍵：向下移動並跨越表格" : "Enter 鍵：在當前表格內換行"}
      >
        {enabled ? (
          <>
            <ArrowDown className="w-4 h-4" />
            <span>跨表</span>
          </>
        ) : (
          <>
            <CornerDownLeft className="w-4 h-4" />
            <span>換行</span>
          </>
        )}
      </button>
    </div>
  );
};