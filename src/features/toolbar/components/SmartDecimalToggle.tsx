// src/features/toolbar/components/SmartDecimalToggle.tsx
import React from 'react';
import { useStore } from '@/store';

export const SmartDecimalToggle: React.FC = () => {
  // 直接從 store 取得單一值，避免物件參考問題
  const smartDecimalEnabled = useStore(state => state.smartDecimalMode.enabled);
  const smartDecimalPreviewMode = useStore(state => state.smartDecimalMode.previewMode);
  const setSmartDecimalMode = useStore(state => state.setSmartDecimalMode);

  const handleToggle = () => {
    if (!smartDecimalEnabled) {
      setSmartDecimalMode({
        enabled: true,
        previewMode: 'hud'
      });
    } else if (smartDecimalPreviewMode === 'hud') {
      setSmartDecimalMode({
        enabled: true,
        previewMode: 'enhanced'
      });
    } else {
      setSmartDecimalMode({
        enabled: false,
        previewMode: 'off'
      });
    }
  };

  const getModeText = () => {
    if (!smartDecimalEnabled) return '關閉';
    if (smartDecimalPreviewMode === 'hud') return '預覽';
    return '增強';
  };

  const getModeColor = () => {
    if (!smartDecimalEnabled) return 'text-gray-500 bg-gray-100';
    if (smartDecimalPreviewMode === 'hud') return 'text-blue-600 bg-blue-100';
    return 'text-green-600 bg-green-100';
  };

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-700">Smart Decimal:</span>
      <button
        onClick={handleToggle}
        className={`
          px-3 py-1 text-sm font-medium rounded-md transition-colors
          ${getModeColor()}
          hover:opacity-80
        `}
      >
        {getModeText()}
      </button>
    </div>
  );
};