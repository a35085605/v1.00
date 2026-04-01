// src/grid/actions/keyBindings.ts

import { KeyBinding, ActionContext } from '@/types/actions';

// ============================================
// Ctrl+1~9 跳至第 N 個 Header Cell (新增)
// ============================================
const headerJumpBindings: KeyBinding[] = Array.from({ length: 9 }, (_, i) => ({
  key: String(i + 1),
  ctrl: true,
  when: (ctx) => !ctx.isEditing,
  action: 'navigate.headerCell',
  payload: { headerCellIndex: i },
  preventDefault: true
}));

/**
 * 連續模式快捷鍵 (Enter = Arrow Down)
 */
const enterMovesDownBindings: KeyBinding[] = [
  // Enter -> 向下移動 (可跨表)
  {
    key: 'Enter',
    when: (ctx) => !ctx.isEditing && ctx.enterMovesDownMode,
    action: 'navigate.down', // ✨ 使用 navigate.down 行為
    payload: { 
      boundary: 'traverse', // ✨ 關鍵：允許跨表格
      maintainColumn: true  // 保持在同一欄
    },
    preventDefault: true
  },
  // Shift+Enter -> 向上移動 (可跨表)
  {
    key: 'Enter',
    shift: true,
    when: (ctx) => !ctx.isEditing && ctx.enterMovesDownMode,
    action: 'navigate.up',
    payload: { 
      boundary: 'traverse',
      maintainColumn: true
    },
    preventDefault: true
  }
];

/**
 * 預設快捷鍵配置
 * 
 * 規格書對應：
 * - Enter/Tab: gridBoundary = noop（不跨表格）
 * - Arrow: gridBoundary = traverse（可跨表格）
 * - PageUp/Down: 直接 traverse
 * - Home/End: row boundary
 * - Ctrl+Home/End: grid boundary
 * - Ctrl+Number: 跳至第 N 個 Header Cell (新增)
 */
export const defaultKeyBindings: KeyBinding[] = [
  // ============================================
  // 6.3 Header 導航 - Ctrl+Number (新增)
  // ============================================
  ...headerJumpBindings,

  // ============================================
  // 6.2.1 Enter、Tab - Navigation Scope 限定在單一 grid
  // ============================================
  
  // Enter: forward, vertical, step
  // columnBoundary: wrap 至 next column first cell
  // gridBoundary: noop
  {
    key: 'Enter',
    when: (ctx) => !ctx.isEditing && !ctx.rPairMode,
    action: 'navigate.enter',
    payload: { 
      boundary: 'wrap',
      gridBoundary: 'noop',
      shift: false
    },
    preventDefault: true
  },
  
  // Shift + Enter: backward, vertical, step
  {
    key: 'Enter',
    shift: true,
    when: (ctx) => !ctx.isEditing && !ctx.rPairMode,
    action: 'navigate.enter',
    payload: { 
      boundary: 'wrap',
      gridBoundary: 'noop',
      shift: true 
    },
    preventDefault: true
  },
  
  // Tab: forward, horizontal, step
  // rowBoundary: wrap 至 next row first cell
  // gridBoundary: noop
  {
    key: 'Tab',
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.right',
    payload: { 
      boundary: 'wrap',
      wrapToNextRow: true,
      gridBoundary: 'noop'
    },
    preventDefault: true
  },
  
  {
    key: 'Tab',
    shift: true,
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.left',
    payload: { 
      boundary: 'wrap',
      wrapToPrevRow: true,
      gridBoundary: 'noop'
    },
    preventDefault: true
  },

  // ============================================
  // 6.2.2 Arrow - 類似 Enter/Tab，但可跨表格 (traverse)
  // ============================================
  
  // ArrowUp: backward, vertical, step
  // columnBoundary: traverse 至 prev grid current column last cell
  {
    key: 'ArrowUp',
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.up',
    payload: { 
      boundary: 'traverse',
      maintainColumn: true
    },
    preventDefault: true
  },
  
  // ArrowDown: forward, vertical, step
  // columnBoundary: traverse 至 next grid current column first cell
  {
    key: 'ArrowDown',
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.down',
    payload: { 
      boundary: 'traverse',
      maintainColumn: true
    },
    preventDefault: true
  },
  
  // ArrowLeft: backward, horizontal, step
  // rowBoundary: wrap 至 next row last cell
  // gridBoundary: traverse 至 prev grid last cell
  {
    key: 'ArrowLeft',
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.left',
    payload: { 
      boundary: 'wrap',
      wrapToPrevRow: true,
      gridBoundary: 'traverse'
    },
    preventDefault: true
  },
  
  // ArrowRight: forward, horizontal, step
  // rowBoundary: wrap 至 next row first cell
  // gridBoundary: traverse 至 next grid first cell
  {
    key: 'ArrowRight',
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.right',
    payload: { 
      boundary: 'wrap',
      wrapToNextRow: true,
      gridBoundary: 'traverse'
    },
    preventDefault: true
  },

  // ============================================
  // 6.2.3 PageUp/PageDown - 直接 traverse 至同欄邊界
  // ============================================
  
  // PageUp: backward, vertical
  // traverse 至 prev grid current column last cell
  {
    key: 'PageUp',
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.pageUp',
    payload: {
      maintainColumn: true,
      targetRow: 'last'
    },
    preventDefault: true
  },
  
  // PageDown: forward, vertical
  // traverse 至 next grid current column first cell
  {
    key: 'PageDown',
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.pageDown',
    payload: {
      maintainColumn: true,
      targetRow: 'first'
    },
    preventDefault: true
  },

  // ============================================
  // 6.2.4 Home/End、Ctrl + Arrow - Jump 至邊界
  // ============================================
  
  // Home (without Ctrl): jump 至 current row first cell
  {
    key: 'Home',
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.home',
    preventDefault: true
  },
  
  // End (without Ctrl): jump 至 current row last cell
  {
    key: 'End',
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.end',
    preventDefault: true
  },
  
  // Ctrl + ArrowUp: jump 至 current column first cell (新增)
  {
    key: 'ArrowUp',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.columnStart',
    preventDefault: true
  },
  
  // Ctrl + ArrowDown: jump 至 current column last cell (新增)
  {
    key: 'ArrowDown',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.columnEnd',
    preventDefault: true
  },
  
  // Ctrl + Home: jump 至 current grid first cell
  {
    key: 'Home',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.gridStart',
    preventDefault: true
  },
  
  // Ctrl + End: jump 至 current grid last cell
  {
    key: 'End',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'navigate.gridEnd',
    preventDefault: true
  },

  // ============================================
  // 6.4 Shift + 方向鍵 - 多選
  // ============================================
  
  {
    key: 'ArrowUp',
    shift: true,
    when: (ctx) => !ctx.isEditing,
    action: 'selection.extend.up',
    preventDefault: true
  },
  {
    key: 'ArrowDown',
    shift: true,
    when: (ctx) => !ctx.isEditing,
    action: 'selection.extend.down',
    preventDefault: true
  },
  {
    key: 'ArrowLeft',
    shift: true,
    when: (ctx) => !ctx.isEditing,
    action: 'selection.extend.left',
    preventDefault: true
  },
  {
    key: 'ArrowRight',
    shift: true,
    when: (ctx) => !ctx.isEditing,
    action: 'selection.extend.right',
    preventDefault: true
  },

  // ============================================
  // 編輯相關
  // ============================================
  
  {
    key: 'F2',
    when: (ctx) => !ctx.isEditing,
    action: 'editing.start.full',
    preventDefault: true
  },
  {
    key: 'Backspace',
    when: (ctx) => !ctx.isEditing,
    action: 'editing.start.clear',
    payload: { triggerKey: 'Backspace' },
    preventDefault: true
  },
  {
    key: 'Delete',
    when: (ctx) => !ctx.isEditing,
    action: 'clipboard.delete',
    preventDefault: true
  },
  {
    key: 'Escape',
    when: (ctx) => ctx.isEditing,
    action: 'editing.cancel',
    preventDefault: true
  },

  // ============================================
  // 剪貼簿操作
  // ============================================
  
  {
    key: 'c',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'clipboard.copy',
    preventDefault: true
  },
  {
    key: 'x',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'clipboard.cut',
    preventDefault: true
  },
  {
    key: 'v',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'clipboard.paste',
    preventDefault: true
  },

  // ============================================
  // 全選
  // ============================================
  
  {
    key: 'a',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'selection.selectAll',
    preventDefault: true
  },

  // ============================================
  // 表格操作
  // ============================================
  
  {
    key: 'Enter',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'table.addRow',
    preventDefault: true
  },
  {
    key: 'Enter',
    ctrl: true,
    shift: true,
    when: (ctx) => !ctx.isEditing,
    action: 'table.addTable',
    preventDefault: true
  },

  // ============================================
  // 圖片查看器
  // ============================================
  
  {
    key: 'a',
    when: (ctx) => !ctx.isEditing,
    action: 'imageViewer.prev',
    preventDefault: true
  },
  {
    key: 'd',
    when: (ctx) => !ctx.isEditing,
    action: 'imageViewer.next',
    preventDefault: true
  },
  {
    key: 'w',
    when: (ctx) => !ctx.isEditing,
    action: 'imageViewer.rotateClockwise',
    preventDefault: true
  },
  {
    key: 's',
    when: (ctx) => !ctx.isEditing,
    action: 'imageViewer.rotateCounterClockwise',
    preventDefault: true
  }
];

/**
 * 6.6 R± Mode 快捷鍵覆蓋
 * 
 * R± 模式下 Enter/Tab 的特殊行為：
 * - Current Row R+ → Current Row R-
 * - Current Row R- → Next Row R+
 * - Last Row R- (Last R-) → traverse 至下一個 dcInverter 表格 (修復)
 */
export const rPairModeBindings: KeyBinding[] = [
  {
    key: 'Enter',
    when: (ctx) => !ctx.isEditing && ctx.rPairMode,
    action: 'navigate.enter',
    payload: { 
      boundary: 'rPair',
      wrapToNextRow: true,
      shift: false
    },
    preventDefault: true
  },
  {
    key: 'Enter',
    shift: true,
    when: (ctx) => !ctx.isEditing && ctx.rPairMode,
    action: 'navigate.enter',
    payload: { 
      boundary: 'rPair',
      wrapToPrevRow: true,
      shift: true
    },
    preventDefault: true
  },
  {
    key: 'Tab',
    when: (ctx) => !ctx.isEditing && ctx.rPairMode,
    action: 'navigate.right',
    payload: { boundary: 'rPair' },
    preventDefault: true
  },
  {
    key: 'Tab',
    shift: true,
    when: (ctx) => !ctx.isEditing && ctx.rPairMode,
    action: 'navigate.left',
    payload: { boundary: 'rPair' },
    preventDefault: true
  }
];

/**
 * 合併快捷鍵配置
 */
export const getAllKeyBindings = (context: ActionContext): KeyBinding[] => {
  let bindings = [...defaultKeyBindings];
  
  // R± Mode 覆蓋
  if (context.rPairMode) {
    bindings = bindings.filter(b => 
      !(b.key === 'Enter' && !b.ctrl && !b.shift) &&
      !(b.key === 'Tab' && !b.ctrl)
    );
    bindings.push(...rPairModeBindings);
  }
  
  else if (context.enterMovesDownMode) {
    // 移除預設的 Enter 行為
    bindings = bindings.filter(b => 
      !(b.key === 'Enter' && !b.ctrl) // 排除 Enter 和 Shift+Enter
    );
    bindings.push(...enterMovesDownBindings);
  }

  return bindings;
};