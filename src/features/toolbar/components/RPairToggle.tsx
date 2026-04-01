// src/features/toolbar/components/RPairToggle.tsx
import React from 'react';
import { useStore } from '@/store';

export const RPairToggle: React.FC = () => {
  // 直接從 store 取得單一值
  const rPairEnabled = useStore(state => state.rPairMode.enabled);
  const setRPairMode = useStore(state => state.setRPairMode);

  const handleToggle = () => {
    const newMode = {
      enabled: !rPairEnabled,
      activeFields: ['rPlus', 'rMinus'] as ['rPlus', 'rMinus']
    };
    setRPairMode(newMode);
  };

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-700">R± Mode:</span>
      <button
        onClick={handleToggle}
        className={`
          px-3 py-1 text-sm font-medium rounded-md transition-colors
          ${rPairEnabled 
            ? 'text-green-600 bg-green-100' 
            : 'text-gray-500 bg-gray-100'
          }
          hover:opacity-80
        `}
      >
        {rPairEnabled ? '開啟' : '關閉'}
      </button>
    </div>
  );
};