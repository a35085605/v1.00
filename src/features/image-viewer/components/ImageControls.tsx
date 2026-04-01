// src/features/image-viewer/components/ImageControls.tsx
import React from 'react';
import { useImageViewer } from '@/store';
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  RotateCw,
  ArrowDownAZ, // 正序圖示
  ArrowUpZA    // 倒序圖示
} from 'lucide-react';
import { Button } from '@/ui';

export const ImageControls: React.FC = () => {
  const { 
    imageViewer, 
    prevImage, 
    nextImage, 
    zoomIn, 
    zoomOut, 
    setZoom,
    toggleSortOrder // 引入 action
  } = useImageViewer();

  const handleReset = () => {
    setZoom(1.0);
  };

  const hasImages = imageViewer.images.length > 0;
  // 只有當 0 張或 1 張圖片時，才禁用上一張/下一張 (因為循環自己等於自己，但也沒必要按)
  const navigationDisabled = imageViewer.images.length <= 1;

  return (
    <div className="flex items-center justify-between p-2 border-b border-gray-200 bg-gray-50">
      {/* 圖片計數 */}
      <div className="text-sm text-gray-600 flex items-center space-x-2">
        {hasImages ? (
          <span>
            {imageViewer.currentImageIndex + 1} / {imageViewer.images.length}
          </span>
        ) : (
          <span>0 / 0</span>
        )}
      </div>

      {/* 控制按鈕 */}
      <div className="flex items-center space-x-1">
        {/* 排序切換按鈕 ✅ */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSortOrder}
          disabled={!hasImages}
          title={imageViewer.sortOrder === 'asc' ? "目前為正序，點擊切換為倒序" : "目前為倒序，點擊切換為正序"}
        >
          {imageViewer.sortOrder === 'asc' ? (
            <ArrowDownAZ className="w-4 h-4 text-gray-600" />
          ) : (
            <ArrowUpZA className="w-4 h-4 text-blue-600" />
          )}
        </Button>

        <div className="h-4 w-px bg-gray-300 mx-1" />

        {/* 上一張 (A) - 移除循環限制 ✅ */}
        <Button
          variant="ghost"
          size="sm"
          onClick={prevImage}
          disabled={navigationDisabled}
          title="上一張 (A) - 支援循環"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        {/* 下一張 (D) - 移除循環限制 ✅ */}
        <Button
          variant="ghost"
          size="sm"
          onClick={nextImage}
          disabled={navigationDisabled}
          title="下一張 (D) - 支援循環"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>

        <div className="h-4 w-px bg-gray-300 mx-1" />

        {/* 順時針旋轉 (W) */}
        <Button
          variant="ghost"
          size="sm"
          onClick={zoomIn}
          title="放大 (W)" // 修正這裡的 tooltip，原本程式碼可能是寫錯成旋轉
        >
          <ZoomIn className="w-4 h-4" />
        </Button>

        {/* 逆時針旋轉 (S) */}
        <Button
          variant="ghost"
          size="sm"
          onClick={zoomOut}
          title="縮小 (S)" // 修正這裡的 tooltip
        >
          <ZoomOut className="w-4 h-4" />
        </Button>

        {/* 重置 */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          title="重置縮放"
        >
          <RotateCw className="w-4 h-4" />
        </Button>
      </div>

      {/* 縮放比例 */}
      <div className="text-sm text-gray-600 min-w-[50px] text-right">
        {Math.round(imageViewer.zoom * 100)}%
      </div>
    </div>
  );
};