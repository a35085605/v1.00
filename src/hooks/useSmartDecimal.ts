// src/hooks/useSmartDecimal.ts
import { useState, useCallback } from 'react';
import { useStore } from '@/store';
import { NumberFormatter } from '@/domain/formatting';

export const useSmartDecimal = () => {
  // 直接從 store 取得單一值
  const smartDecimalEnabled = useStore(state => state.smartDecimalMode.enabled);
  const smartDecimalPreviewMode = useStore(state => state.smartDecimalMode.previewMode);
  
  const [previewValue, setPreviewValue] = useState<string>('');
  const [previewPosition, setPreviewPosition] = useState<{ x: number; y: number } | null>(null);

  const updatePreview = useCallback((input: string, precision: number, cellElement?: HTMLElement) => {
    if (!smartDecimalEnabled || smartDecimalPreviewMode === 'off') {
      setPreviewValue('');
      setPreviewPosition(null);
      return;
    }

    const integerSequence = input.replace(/[^\d]/g, '');
    
    if (integerSequence.length === 0) {
      setPreviewValue('');
      setPreviewPosition(null);
      return;
    }

    const preview = NumberFormatter.formatSmartDecimalPreview(integerSequence, precision);
    setPreviewValue(preview);

    if (cellElement && smartDecimalPreviewMode === 'hud') {
      const rect = cellElement.getBoundingClientRect();
      setPreviewPosition({
        x: rect.left,
        y: rect.top - 30
      });
    }
  }, [smartDecimalEnabled, smartDecimalPreviewMode]);

  const clearPreview = useCallback(() => {
    setPreviewValue('');
    setPreviewPosition(null);
  }, []);

  return {
    previewValue,
    previewPosition,
    updatePreview,
    clearPreview,
    isPreviewMode: smartDecimalEnabled && smartDecimalPreviewMode !== 'off'
  };
};