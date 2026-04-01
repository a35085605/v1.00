// src/features/image-viewer/components/ImageDisplay.tsx
import React, { useRef, useEffect } from 'react';
import { useImageViewer } from '@/store';

export const ImageDisplay: React.FC = () => {
  const { imageViewer } = useImageViewer();
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentImage = imageViewer.images[imageViewer.currentImageIndex];

  useEffect(() => {
    if (imageRef.current && containerRef.current) {
      const img = imageRef.current;
      const container = containerRef.current;
      
      img.onload = () => {
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        const imgWidth = img.naturalWidth;
        const imgHeight = img.naturalHeight;

        const scale = Math.min(
          containerWidth / imgWidth,
          containerHeight / imgHeight,
          1
        );

        img.style.width = `${imgWidth * scale}px`;
        img.style.height = `${imgHeight * scale}px`;
      };
    }
  }, [currentImage]);

  if (!currentImage) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <p>無圖片</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full flex items-center justify-center bg-gray-100 overflow-auto"
    >
      <img
        ref={imageRef}
        src={currentImage}
        alt={`Image ${imageViewer.currentImageIndex + 1}`}
        className="max-w-full max-h-full object-contain transition-transform duration-200 ease-in-out"
        style={{
          transform: `
            scale(${imageViewer.zoom})
            rotate(${imageViewer.rotation || 0}deg)
          `,
          transformOrigin: 'center center',
        }}
      />
    </div>
  );
};