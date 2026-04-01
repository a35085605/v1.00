// src/types/domain/dataTypes.ts
export interface SmartDecimalMode {
  enabled: boolean;
  previewMode: 'off' | 'hud' | 'enhanced';
}

export interface RPairMode {
  enabled: boolean;
  activeFields: ['rPlus', 'rMinus'];
}

export interface ImageViewerState {
  isVisible: boolean;
  width: number;
  currentImageIndex: number;
  images: string[];
  zoom: number;
  rotation: number; // 補上原始介面定義漏掉的 rotation
  folderHandle: FileSystemDirectoryHandle | null;
  sortOrder: 'asc' | 'desc'; // ✅ 新增：排序狀態
}