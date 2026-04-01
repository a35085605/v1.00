// src/store/rootStore.ts
import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import { DataInputSlice, createDataInputSlice } from './slices/dataInputSlice';
import { GridEngineSlice, createGridEngineSlice } from './slices/gridEngineSlice';
import { ImageViewerSlice, createImageViewerSlice } from './slices/imageViewerSlice';
import { ContextMenuSlice, createContextMenuSlice } from './slices/contextMenuSlice';
import { DCSamplingSlice, createDCSamplingSlice } from './slices/dcSamplingSlice';
import { RASamplingSlice, createRASamplingSlice } from './slices/raSamplingSlice';
import { VIVRSlice, createVIVRSlice } from './slices/viVrSlice';
import { loadStore, setupAutoSave, saveStore } from './persistence';

export type RootStore = 
  DataInputSlice & 
  GridEngineSlice & 
  ImageViewerSlice & 
  ContextMenuSlice & 
  DCSamplingSlice &
  RASamplingSlice &
  VIVRSlice;

const isDevelopment = import.meta.env.DEV;

export const useStore = create<RootStore>()(
  (isDevelopment ? devtools : (fn: any) => fn)(
    subscribeWithSelector(
      (...args) => {
        const initialState = {
          ...createDataInputSlice(...args),
          ...createGridEngineSlice(...args),
          ...createImageViewerSlice(...args),
          ...createContextMenuSlice(...args),
          ...createDCSamplingSlice(...args),
          ...createRASamplingSlice(...args),
          ...createVIVRSlice(...args)
        };

        const savedData = loadStore();
        if (savedData) {
          console.log('🔄 正在還原上次的工作狀態...');
          return { ...initialState, ...savedData };
        }

        return initialState;
      }
    ),
    { name: 'photovoltaic-data-store', enabled: isDevelopment }
  )
);

// ✅ 修復：移除有問題的訂閱，改用手動觸發
let autoSaveCleanup: (() => void) | null = null;

export const enableAutoSave = () => {
  if (autoSaveCleanup) {
    console.warn('自動儲存已經啟用');
    return;
  }
  
  autoSaveCleanup = setupAutoSave(useStore.getState);
};

export const disableAutoSave = () => {
  if (autoSaveCleanup) {
    autoSaveCleanup();
    autoSaveCleanup = null;
  }
};

// ✅ 修復：移除會造成無限循環的訂閱
// 改為在重要操作後手動調用 saveStore

// 頁面卸載前儲存
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    console.log('💾 頁面關閉前儲存資料...');
    saveStore(useStore.getState());
  });
}

// ✅ Helper Hooks（保持不變，但添加穩定性優化）
export const useContextMenuStore = () => {
  const contextMenu = useStore(state => state.contextMenu);
  const showContextMenu = useStore(state => state.showContextMenu);
  const hideContextMenu = useStore(state => state.hideContextMenu);

  return {
    contextMenu,
    showContextMenu,
    hideContextMenu
  };
};

export const useDataInput = () => {
  const acPanel = useStore(state => state.acPanel);
  const dcInverterTables = useStore(state => state.dcInverterTables);
  const smartDecimalMode = useStore(state => state.smartDecimalMode);
  const rPairMode = useStore(state => state.rPairMode);
  const activeTableId = useStore(state => state.activeTableId);
  const isLoading = useStore(state => state.isLoading);
  const error = useStore(state => state.error);
  
  const initializeAcPanel = useStore(state => state.initializeAcPanel);
  const addDcInverterTable = useStore(state => state.addDcInverterTable);
  const removeDcInverterTable = useStore(state => state.removeDcInverterTable);
  const updateCellValue = useStore(state => state.updateCellValue);
  const addRow = useStore(state => state.addRow);
  const removeRow = useStore(state => state.removeRow);
  const setSmartDecimalMode = useStore(state => state.setSmartDecimalMode);
  const setRPairMode = useStore(state => state.setRPairMode);

  return {
    acPanel,
    dcInverterTables,
    smartDecimalMode,
    rPairMode,
    activeTableId,
    isLoading,
    error,
    initializeAcPanel,
    addDcInverterTable,
    removeDcInverterTable,
    updateCellValue,
    addRow,
    removeRow,
    setSmartDecimalMode,
    setRPairMode
  };
};

export const useGridEngine = () => {
  const selectionState = useStore(state => state.selectionState);
  const editingState = useStore(state => state.editingState);
  
  const setFocus = useStore(state => state.setFocus);
  const startSelection = useStore(state => state.startSelection);
  const updateSelection = useStore(state => state.updateSelection);
  const endSelection = useStore(state => state.endSelection);
  const clearSelection = useStore(state => state.clearSelection);
  const startEditing = useStore(state => state.startEditing);
  const updateEditingValue = useStore(state => state.updateEditingValue);
  const stopEditing = useStore(state => state.stopEditing);
  const cancelEditing = useStore(state => state.cancelEditing);

  return {
    selectionState,
    editingState,
    setFocus,
    startSelection,
    updateSelection,
    endSelection,
    clearSelection,
    startEditing,
    updateEditingValue,
    stopEditing,
    cancelEditing
  };
};

export const useFocusedCell = () => {
  return useStore(state => state.selectionState.focus.focused);
};

export const useIsEditing = () => {
  return useStore(state => state.editingState.mode !== 'none');
};

export const useImageViewer = () => {
  const imageViewer = useStore(state => state.imageViewer);
  
  const setImageViewerVisible = useStore(state => state.setImageViewerVisible);
  const setImageViewerWidth = useStore(state => state.setImageViewerWidth);
  const nextImage = useStore(state => state.nextImage);
  const prevImage = useStore(state => state.prevImage);
  const zoomIn = useStore(state => state.zoomIn);
  const zoomOut = useStore(state => state.zoomOut);
  const rotateClockwise = useStore(state => state.rotateClockwise);
  const rotateCounterClockwise = useStore(state => state.rotateCounterClockwise);
  const setImages = useStore(state => state.setImages);
  const setFolderHandle = useStore(state => state.setFolderHandle);
  const setZoom = useStore(state => state.setZoom);
  const toggleSortOrder = useStore(state => state.toggleSortOrder);

  return {
    imageViewer,
    setImageViewerVisible,
    setImageViewerWidth,
    nextImage,
    prevImage,
    zoomIn,
    zoomOut,
    rotateClockwise,
    rotateCounterClockwise,
    setImages,
    setFolderHandle,
    setZoom,
    toggleSortOrder
  };
};

export const useRASampling = () => {
  const raSamplingTable = useStore(state => state.raSamplingTable);
  const lastRASamplingTime = useStore(state => state.lastRASamplingTime);
  const raSamplingSources = useStore(state => state.raSamplingSources);
  
  const initializeRASampling = useStore(state => state.initializeRASampling);
  const resampleRASampling = useStore(state => state.resampleRASampling);
  const updateRAHeaderData = useStore(state => state.updateRAHeaderData);
  const updateRAIrradiance = useStore(state => state.updateRAIrradiance);
  const recalculateRAFields = useStore(state => state.recalculateRAFields);

  return {
    raSamplingTable,
    lastRASamplingTime,
    raSamplingSources,
    initializeRASampling,
    resampleRASampling,
    updateRAHeaderData,
    updateRAIrradiance,
    recalculateRAFields
  };
};

export const useVIVR = () => {
  const viTables = useStore(state => state.viTables);
  const vrTables = useStore(state => state.vrTables);
  
  const initializeVIVRTables = useStore(state => state.initializeVIVRTables);
  const updateVIVRTables = useStore(state => state.updateVIVRTables);

  return {
    viTables,
    vrTables,
    initializeVIVRTables,
    updateVIVRTables
  };
};