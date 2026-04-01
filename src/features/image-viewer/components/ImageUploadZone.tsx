// src/features/image-viewer/components/ImageUploadZone.tsx
import React, { useCallback, useState } from 'react';
import { useImageViewer } from '@/store';
import { Upload } from 'lucide-react';

// --- Helper Functions for Folder Drop ---

const isImageFile = (file: File): boolean => 
  /\.(jpg|jpeg|png|webp|bmp)$/i.test(file.name);

const getFileFromFileEntry = (entry: FileSystemFileEntry): Promise<File> => 
  new Promise((resolve, reject) => entry.file(resolve, reject));

const readAllDirectoryEntries = (directoryReader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> => {
  return new Promise((resolve, reject) => {
    let allEntries: FileSystemEntry[] = [];
    
    const readEntries = () => {
      directoryReader.readEntries(
        (entries) => {
          if (entries.length === 0) {
            resolve(allEntries);
          } else {
            allEntries = allEntries.concat(entries);
            readEntries(); // Recursively call to read next batch
          }
        },
        reject
      );
    };

    readEntries();
  });
};

const traverseFileTree = async (entry: FileSystemEntry): Promise<File[]> => {
  if (entry.isFile) {
    const file = await getFileFromFileEntry(entry as FileSystemFileEntry);
    return isImageFile(file) ? [file] : [];
  }

  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    const entries = await readAllDirectoryEntries(reader);
    const filePromises = entries.map(traverseFileTree);
    const filesArray = await Promise.all(filePromises);
    return filesArray.flat();
  }

  return [];
};

// --- Component ---

export const ImageUploadZone: React.FC = () => {
  const { setImages } = useImageViewer();
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);

    let imageFiles: File[] = [];
    
    if (e.dataTransfer.items) {
      const items = Array.from(e.dataTransfer.items).filter(item => item.kind === 'file');
      const processingPromises = items.map(item => {
        const entry = item.webkitGetAsEntry();
        return entry ? traverseFileTree(entry) : Promise.resolve([]);
      });
      
      const results = await Promise.all(processingPromises);
      imageFiles = results.flat();
    }
    
    // Fallback for browsers that don't support getAsEntry well, or if only files are dropped
    if (imageFiles.length === 0 && e.dataTransfer.files) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      imageFiles = droppedFiles.filter(isImageFile);
    }
    
    if (imageFiles.length > 0) {
      // Sort images by name (natural sort for numbers)
      imageFiles.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
      
      const urls = imageFiles.map(file => URL.createObjectURL(file));
      setImages(urls);
    }
  }, [setImages]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDraggingOver(false);
  }, []);

  return (
    <div
      className={`h-full flex flex-col items-center justify-center p-8 text-center border-2 border-dashed transition-colors ${
        isDraggingOver 
          ? 'border-blue-400 bg-blue-50' 
          : 'border-gray-300'
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <Upload className="w-16 h-16 text-gray-300 mb-4" />
      <p className="text-gray-500 mb-2">將圖片或資料夾拖放至此處</p>
      <p className="text-sm text-gray-400">
        或使用工具列的「綁定圖片資料夾」按鈕
      </p>
      <p className="text-xs text-gray-400 mt-4">
        支援格式：JPG、PNG、WebP、BMP
      </p>
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
        <p className="text-sm text-blue-700 font-medium mb-2">快捷鍵提示：</p>
        <ul className="text-xs text-blue-600 space-y-1 text-left">
          <li>• <kbd className="px-1.5 py-0.5 bg-white border border-blue-300 rounded">A</kbd> - 上一張圖片</li>
          <li>• <kbd className="px-1.5 py-0.5 bg-white border border-blue-300 rounded">D</kbd> - 下一張圖片</li>
          <li>• <kbd className="px-1.5 py-0.5 bg-white border border-blue-300 rounded">W</kbd> - 順時針旋轉</li>
          <li>• <kbd className="px-1.5 py-0.5 bg-white border border-blue-300 rounded">S</kbd> - 逆時針旋轉</li>
        </ul>
      </div>
    </div>
  );
};