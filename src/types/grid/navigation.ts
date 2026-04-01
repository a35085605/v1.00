// src/types/grid/navigation.ts
export type Direction = 'forward' | 'backward';
export type Position = 'prev' | 'current' | 'next';
export type Axis = 'table' | 'header' | 'grid' | 'row' | 'column';
export type Edge = 'first' | 'last';

/**
 * 更新後的 Cell Coordinate
 * section 現在更清晰地表示位置
 */
export interface CellCoordinateV2 {
  tableId: string;
  tableType: string;
  section: SectionType;      // 'header' | 'body' | 'footer'
  rowIndex: number;          // Header section 中永遠是 0
  colIndex: number;
}

/**
 * 導航邊界 - 簡化後的版本
 */
export type NavigationBoundaryV2 = 
  | 'internal'      // Section 內部移動
  | 'sectionStart'  // Section 起始邊界
  | 'sectionEnd'    // Section 結束邊界
  | 'tableStart'    // Table 起始邊界（Header 首格）
  | 'tableEnd'      // Table 結束邊界（Body 末格）
  | 'rPair';        // R± 模式邊界

/**
 * Section 切換動作
 */
export type SectionTransition = 
  | 'none'              // 不切換
  | 'headerToBody'      // Header → Body
  | 'bodyToHeader'      // Body → Header
  | 'toNextTable'       // 當前表格 → 下一表格
  | 'toPrevTable';      // 當前表格 → 上一表格

/**
 * 導航結果
 */
export interface NavigationResultV2 {
  newPosition: CellCoordinateV2 | null;
  sectionTransition: SectionTransition;
  needsAddRow?: boolean;
  tableId?: string;
}

export type NavigationBoundary = 
  | 'internal'  // 同一軸內（未觸邊）
  | 'header'    // 標題列起訖邊界
  | 'column'    // 欄起訖邊界  
  | 'row'       // 列起訖邊界
  | 'grid'      // 儲存格起訖邊界
  | 'data'      // 連續有值區塊的邊界
  | 'select'    // 多選區邊界
  | 'rPair';    // R+、R- 邊界

export type NavigationAction = 
  | 'noop'       // 無行為
  | 'step'       // 單步移動
  | 'jump'       // 軸內多步移動
  | 'loop'       // 在軸內迴繞
  | 'wrap'       // 跨軸換行／換欄
  | 'transition'; // Header ⇄ Grid 間的切換

export interface NavigationCommand {
  key: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
}

export interface NavigationResult {
  action: NavigationAction;
  targetAxis: Axis;
  targetPosition: Position;
  boundary: NavigationBoundary;
}


export interface SelectionRange {
  start: CellCoordinate;
  end: CellCoordinate;
}

export interface FocusState {
  focused: CellCoordinate | null;
  lastFocusedByTable: Record<string, CellCoordinate>; // 每個表格的最後焦點
}

export interface SelectionState {
  focus: FocusState;
  selection: SelectionRange | null;
  multiSelection: SelectionRange[];
  isSelecting: boolean;
}