// src/hooks/keyboard/useKeyboardRouter.ts

import { useEffect } from 'react';
import { useActionSystem } from './useActionSystem';

export const useKeyboardRouter = () => {
  const { handleKeyEvent } = useActionSystem();
  
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      handleKeyEvent(event);
    };
    
    document.addEventListener('keydown', handler, true);
    return () => document.removeEventListener('keydown', handler, true);
  }, [handleKeyEvent]);
};