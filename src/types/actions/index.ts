// src/types/actions/index.ts

import { CellCoordinate } from '@/types/grid';

// ============================================
// Action Types - 所有可執行的行為
// ============================================

export type NavigationAction =
  | 'navigate.up'
  | 'navigate.down'
  | 'navigate.left'
  | 'navigate.right'
  | 'navigate.pageUp'
  | 'navigate.pageDown'
  | 'navigate.home'           // 行首
  | 'navigate.end'            // 行尾
  | 'navigate.columnStart'    // ✅ 新增：欄首 (Ctrl+ArrowUp)
  | 'navigate.columnEnd'      // ✅ 新增：欄尾 (Ctrl+ArrowDown)
  | 'navigate.gridStart'      // Grid 首格 (Ctrl+Home)
  | 'navigate.gridEnd'        // Grid 末格 (Ctrl+End)
  | 'navigate.nextTable'
  | 'navigate.prevTable'
  | 'navigate.headerCell'    // ✅ 新增：跳至第 N 個 Header Cell (Ctrl+Number)
  | 'navigate.enter';

export type SelectionAction =
  | 'selection.start'
  | 'selection.extend.up'
  | 'selection.extend.down'
  | 'selection.extend.left'
  | 'selection.extend.right'
  | 'selection.selectAll'
  | 'selection.clear';

export type EditingAction =
  | 'editing.start.full'      // F2
  | 'editing.start.quick'     // 直接輸入
  | 'editing.start.clear'     // Backspace
  | 'editing.stop'
  | 'editing.cancel';

export type ClipboardAction =
  | 'clipboard.copy'
  | 'clipboard.cut'
  | 'clipboard.paste'
  | 'clipboard.delete';

export type TableOperationAction =
  | 'table.addRow'
  | 'table.deleteRow'
  | 'table.addTable'
  | 'table.deleteTable'
  | 'table.copyTable';

export type ImageViewerAction =
  | 'imageViewer.next'
  | 'imageViewer.prev'
  | 'imageViewer.rotateClockwise'
  | 'imageViewer.rotateCounterClockwise';

export type ActionType =
  | NavigationAction
  | SelectionAction
  | EditingAction
  | ClipboardAction
  | TableOperationAction
  | ImageViewerAction;

// ============================================
// Action Context - 執行環境
// ============================================

export interface ActionContext {
  // 當前狀態
  focusedCell: CellCoordinate | null;
  isEditing: boolean;
  hasSelection: boolean;
  
  // 模式狀態
  rPairMode: boolean;
  smartDecimalMode: boolean;
  enterMovesDownMode: boolean;
  
  // 表格資料
  tables: any[];
  currentTable: any | null;
}

// ============================================
// Action Payload - 額外參數
// ============================================

export interface NavigationPayload {
  boundary?: 'wrap' | 'stop' | 'transition';
  preserveSelection?: boolean;
  headerCellIndex?: number; // ✅ 新增：用於 Ctrl+Number 跳至 Header
  shift?: boolean;
}

export interface EditingPayload {
  initialValue?: string;
  triggerKey?: string;
}

export type ActionPayload = 
  | NavigationPayload 
  | EditingPayload 
  | Record<string, any>;

// ============================================
// Action - 完整的行為描述
// ============================================

export interface Action {
  type: ActionType;
  payload?: ActionPayload;
  context?: Partial<ActionContext>;
}

// ============================================
// Action Result - 執行結果
// ============================================

export type ActionResult = 
  | { success: true; data?: any }
  | { success: false; error: string };

// ============================================
// Key Binding - 快捷鍵配置
// ============================================

export interface KeyBinding {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  
  // 條件：只在特定狀態下生效
  when?: (context: ActionContext) => boolean;
  
  // 映射的行為
  action: ActionType;
  payload?: ActionPayload;
  
  // 是否阻止預設行為
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

// ============================================
// Navigation Config - 導航配置
// ============================================

export interface NavigationConfig {
  // 基礎導航行為配置
  moveRight: {
    boundary: 'wrap' | 'stop' | 'transition';
    wrapToNextRow?: boolean;
    transitionToNextTable?: boolean;
  };
  
  moveDown: {
    boundary: 'wrap' | 'stop' | 'transition';
    wrapToNextColumn?: boolean;
    transitionToNextTable?: boolean;
  };
  
  // ... 其他方向類似
}


export type NavigationActionV2 =
  // Section 內導航
  | 'navigate.up'
  | 'navigate.down'
  | 'navigate.left'
  | 'navigate.right'
  
  // Section 邊界導航
  | 'navigate.rowStart'
  | 'navigate.rowEnd'
  | 'navigate.sectionStart'
  | 'navigate.sectionEnd'
  | 'navigate.tableStart'
  | 'navigate.tableEnd'
  
  // 跨 Section/Table 導航
  | 'navigate.toSection'      // 切換到指定 Section
  | 'navigate.toHeaderCell'   // Ctrl+Number
  | 'navigate.nextTable'
  | 'navigate.prevTable'
  
  // R± 模式
  | 'navigate.rPairNext'
  | 'navigate.rPairPrev';

export interface NavigationPayloadV2 {
  // 邊界行為
  rowBoundary?: 'stop' | 'wrap';
  columnBoundary?: 'stop' | 'wrap';
  sectionBoundary?: 'stop' | 'noop' | 'transition';
  tableBoundary?: 'stop' | 'noop' | 'traverse';
  
  // 目標
  targetSection?: 'header' | 'body';
  colIndex?: number;
  maintainColumn?: boolean;
}

// ============================================
// 導航規則摘要（簡化版）
// ============================================

/*
┌─────────────────────────────────────────────────────────────┐
│                    導航規則摘要                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Section 內導航：                                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Arrow     │ step，到邊界跨 Section                  │   │
│  │  Enter     │ 垂直 step + column wrap，邊界 noop     │   │
│  │  Tab       │ 水平 step + row wrap，Header→Body     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Section 間切換：                                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Arrow↑ at Body[0]    → Header[0][same col]        │   │
│  │  Arrow↓ at Header[0]  → Body[0][same col]          │   │
│  │  Tab at Header end    → Body[0][0]                  │   │
│  │  Enter in Header      → Body[0][remembered col]     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  跨 Table：                                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Arrow↑ at Table top  → Prev Table Body[last]      │   │
│  │  Arrow↓ at Table end  → Next Table Header[0]       │   │
│  │  PageUp/Down          → Prev/Next Table            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
*/