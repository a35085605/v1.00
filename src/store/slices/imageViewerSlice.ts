// src/store/slices/imageViewerSlice.ts
import { StateCreator } from 'zustand';
import { ImageViewerState } from '@/types/domain';

export interface ImageViewerSlice {
  imageViewer: ImageViewerState;
  
  // Actions
  setImageViewerVisible: (visible: boolean) => void;
  setImageViewerWidth: (width: number) => void;
  setCurrentImageIndex: (index: number) => void;
  setImages: (images: string[]) => void;
  setZoom: (zoom: number) => void;
  setFolderHandle: (handle: FileSystemDirectoryHandle | null) => void;
  
  // 圖片導航與操作
  nextImage: () => void;
  prevImage: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  rotateClockwise: () => void;
  rotateCounterClockwise: () => void;
  toggleSortOrder: () => void; // ✅ 新增：切換排序
}

export const createImageViewerSlice: StateCreator<ImageViewerSlice> = (set, get) => ({
  imageViewer: {
    isVisible: true,
    width: 300,
    currentImageIndex: 0,
    images: [],
    zoom: 1.0,
    rotation: 0,
    folderHandle: null,
    sortOrder: 'asc' // ✅ 初始化排序
  },

  setImageViewerVisible: (visible) => {
    set((state) => ({
      imageViewer: { ...state.imageViewer, isVisible: visible }
    }));
  },

  setImageViewerWidth: (width) => {
    set((state) => ({
      imageViewer: { ...state.imageViewer, width: Math.max(200, Math.min(800, width)) }
    }));
  },

  setCurrentImageIndex: (index) => {
    set((state) => {
      const maxIndex = state.imageViewer.images.length - 1;
      // 保持邊界檢查，雖然 next/prev 會用循環，但直接設定 index 仍須防呆
      const clampedIndex = Math.max(0, Math.min(maxIndex, index));
      return {
        imageViewer: { ...state.imageViewer, currentImageIndex: clampedIndex }
      };
    });
  },

  setImages: (images) => {
    // 載入新圖片時，重置為正序 (asc)，因為外部傳入通常是檔名排序過的
    set((state) => ({
      imageViewer: { 
        ...state.imageViewer, 
        images, 
        currentImageIndex: 0,
        sortOrder: 'asc',
        zoom: 1.0,
        rotation: 0
      }
    }));
  },

  setZoom: (zoom) => {
    set((state) => ({
      imageViewer: { ...state.imageViewer, zoom: Math.max(0.1, Math.min(5.0, zoom)) }
    }));
  },

  rotateClockwise: () => {
    set((state) => ({
      imageViewer: {
        ...state.imageViewer,
        rotation: (state.imageViewer.rotation + 90) % 360
      }
    }));
  },

  rotateCounterClockwise: () => {
    set((state) => ({
      imageViewer: {
        ...state.imageViewer,
        rotation: (state.imageViewer.rotation - 90 + 360) % 360
      }
    }));
  },

  setFolderHandle: (handle) => {
    set((state) => ({
      imageViewer: { ...state.imageViewer, folderHandle: handle }
    }));
  },

  // ✅ 修改：支援循環播放 (Last -> First)
  nextImage: () => {
    const { imageViewer } = get();
    const len = imageViewer.images.length;
    if (len === 0) return;

    const nextIndex = (imageViewer.currentImageIndex + 1) % len;
    get().setCurrentImageIndex(nextIndex);
  },

  // ✅ 修改：支援循環播放 (First -> Last)
  prevImage: () => {
    const { imageViewer } = get();
    const len = imageViewer.images.length;
    if (len === 0) return;

    // (0 - 1 + len) % len確保不會出現負數
    const prevIndex = (imageViewer.currentImageIndex - 1 + len) % len;
    get().setCurrentImageIndex(prevIndex);
  },

  zoomIn: () => {
    const { imageViewer } = get();
    get().setZoom(imageViewer.zoom * 1.2);
  },

  zoomOut: () => {
    const { imageViewer } = get();
    get().setZoom(imageViewer.zoom / 1.2);
  },

  // ✅ 新增：切換排序邏輯
  toggleSortOrder: () => {
    set((state) => {
      const { images, currentImageIndex, sortOrder } = state.imageViewer;
      if (images.length <= 1) return state;

      // 反轉陣列
      const newImages = [...images].reverse();
      const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';

      // 重新計算當前索引，確保使用者視覺上看到的是同一張圖
      // 範例：[A, B, C, D] (len=4), current=B(1)
      // 反轉：[D, C, B, A], B 變成 index 2
      // 公式：length - 1 - oldIndex
      const newIndex = images.length - 1 - currentImageIndex;

      return {
        imageViewer: {
          ...state.imageViewer,
          images: newImages,
          sortOrder: newSortOrder,
          currentImageIndex: newIndex
        }
      };
    });
  }
});