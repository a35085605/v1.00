// src/features/image-viewer/ImageViewer.tsx
import React from 'react';
import { Drawer } from '@/ui';
import { ImageDisplay } from './components/ImageDisplay';
import { ImageControls } from './components/ImageControls';
import { ImageUploadZone } from './components/ImageUploadZone';
import { useImageViewer } from '@/store';

export const ImageViewer: React.FC = () => {
  const { imageViewer, setImageViewerWidth } = useImageViewer();

  return (
    <Drawer
      isOpen={imageViewer.isVisible}
      width={imageViewer.width}
      onWidthChange={setImageViewerWidth}
      minWidth={200}
      maxWidth={800}
      side="left"
    >
      <div className="h-full flex flex-col">
        {/* 控制列 */}
        <ImageControls />

        {/* 圖片顯示區 */}
        <div className="flex-1 overflow-hidden">
          {imageViewer.images.length > 0 ? (
            <ImageDisplay />
          ) : (
            <ImageUploadZone />
          )}
        </div>
      </div>
    </Drawer>
  );
};