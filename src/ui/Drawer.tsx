// src/ui/Drawer.tsx
import React, { useRef, useState, useEffect } from 'react';

interface DrawerProps {
  isOpen: boolean;
  children: React.ReactNode;
  width: number;
  onWidthChange?: (width: number) => void;
  minWidth?: number;
  maxWidth?: number;
  side?: 'left' | 'right';
}

export const Drawer: React.FC<DrawerProps> = ({ 
  isOpen, 
  children, 
  width, 
  onWidthChange,
  minWidth = 200,
  maxWidth = 800,
  side = 'left'
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!onWidthChange) return;

      let newWidth: number;
      if (side === 'left') {
        newWidth = e.clientX;
      } else {
        newWidth = window.innerWidth - e.clientX;
      }

      newWidth = Math.max(minWidth, Math.min(maxWidth, newWidth));
      onWidthChange(newWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onWidthChange, minWidth, maxWidth, side]);

  if (!isOpen) return null;

  return (
    <div
      ref={drawerRef}
      className="relative bg-white border-r border-gray-200 flex-shrink-0"
      style={{ width: `${width}px` }}
    >
      {children}
      
      {/* 調整大小手柄 */}
      {onWidthChange && (
        <div
          className={`
            absolute top-0 ${side === 'left' ? 'right-0' : 'left-0'} 
            w-1 h-full cursor-col-resize bg-gray-300 hover:bg-blue-400 
            transition-colors z-10
            ${isDragging ? 'bg-blue-400' : ''}
          `}
          onMouseDown={() => setIsDragging(true)}
        />
      )}
    </div>
  );
};