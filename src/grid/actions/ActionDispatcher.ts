// src/grid/actions/ActionDispatcher.ts

import { 
  Action, 
  ActionType, 
  ActionContext, 
  ActionResult, 
  KeyBinding 
} from '@/types/actions';
import { NavigationHandler, SelectionHandler, TableOperationHandler } from './handlers/navigationHandler';
import { NavigationEngine } from '@/grid/engine/navigation';

/**
 * Action Dispatcher - 統一的行為調度系統
 * 
 * 職責：
 * 1. 接收 Action
 * 2. 路由到對應的 Handler
 * 3. 執行並返回結果
 */
export class ActionDispatcher {
  private navigationHandler: NavigationHandler;
  private selectionHandler: SelectionHandler;
  private tableOperationHandler: TableOperationHandler;
  
  // 存儲訂閱的回調
  private subscribers: Map<ActionType, Array<(result: ActionResult) => void>> = new Map();
  
  constructor(navigationEngine: NavigationEngine) {
    this.navigationHandler = new NavigationHandler(navigationEngine);
    this.selectionHandler = new SelectionHandler();
    this.tableOperationHandler = new TableOperationHandler();
  }
  
  /**
   * 分發 Action
   */
  dispatch(action: Action, context: ActionContext): ActionResult {
    console.log('🎬 Dispatching action:', action.type, action.payload);
    
    let result: ActionResult;
    
    // 路由到對應的 Handler
    if (action.type.startsWith('navigate.')) {
      result = this.handleNavigation(action, context);
    } else if (action.type.startsWith('selection.')) {
      result = this.handleSelection(action, context);
    } else if (action.type.startsWith('editing.')) {
      result = this.handleEditing(action, context);
    } else if (action.type.startsWith('clipboard.')) {
      result = this.handleClipboard(action, context);
    } else if (action.type.startsWith('table.')) {
      result = this.handleTableOperation(action, context);
    } else if (action.type.startsWith('imageViewer.')) {
      result = this.handleImageViewer(action, context);
    } else {
      result = { success: false, error: `Unknown action type: ${action.type}` };
    }
    
    // 觸發訂閱的回調
    this.notifySubscribers(action.type, result);
    
    return result;
  }
  
  /**
  * 處理導航行為
  */
  private handleNavigation(action: Action, context: ActionContext): ActionResult {
    const payload = action.payload || {};
    
    let result: ActionResult;
    
    switch (action.type) {
      case 'navigate.up':
        result = this.navigationHandler.up(context, payload);
        break;
      case 'navigate.down':
        result = this.navigationHandler.down(context, payload);
        break;
      case 'navigate.left':
        result = this.navigationHandler.left(context, payload);
        break;
      case 'navigate.right':
        result = this.navigationHandler.right(context, payload);
        break;
      case 'navigate.enter':
        result = this.navigationHandler.enter(context, payload);
        break;
      case 'navigate.home':
        result = this.navigationHandler.home(context);
        break;
      case 'navigate.end':
        result = this.navigationHandler.end(context);
        break;
      
      // ✅ 新增：Ctrl+ArrowUp/Down
      case 'navigate.columnStart':
        result = this.navigationHandler.columnStart(context);
        break;
      case 'navigate.columnEnd':
        result = this.navigationHandler.columnEnd(context);
        break;
      
      case 'navigate.gridStart':
        result = this.navigationHandler.gridStart(context);
        break;
      case 'navigate.gridEnd':
        result = this.navigationHandler.gridEnd(context);
        break;
      case 'navigate.pageUp':
        result = this.navigationHandler.pageUp(context);
        break;
      case 'navigate.pageDown':
        result = this.navigationHandler.pageDown(context);
        break;
      
      // ✅ 新增：Ctrl+Number 跳至 Header
      case 'navigate.headerCell':
        result = this.navigationHandler.headerCell(context, payload);
        break;
      
      default:
        return { success: false, error: `Unhandled navigation: ${action.type}` };
    }
    
    // ✅ 檢查是否需要自動新增行
    if (result.success && result.data?.needsAddRow && result.data?.tableId) {
      console.log('🔄 Navigation 觸發自動新增行:', result.data.tableId);
      
      // 同步觸發新增行的 action
      const addRowResult = this.tableOperationHandler.addRow({
        ...context,
        focusedCell: result.data.newPosition
      });
      
      // 通知訂閱者執行新增行操作
      this.notifySubscribers('table.addRow', addRowResult);
    }
    
    return result;
  }
  
  /**
   * 處理選取行為
   */
  private handleSelection(action: Action, context: ActionContext): ActionResult {
    switch (action.type) {
      case 'selection.extend.up':
        return this.selectionHandler.extendUp(context);
      case 'selection.extend.down':
        return this.selectionHandler.extendDown(context);
      case 'selection.selectAll':
        return this.selectionHandler.selectAll(context);
      case 'selection.clear':
        return { success: true, data: { operation: 'clearSelection' } };
      default:
        return { success: false, error: `Unhandled selection: ${action.type}` };
    }
  }
  
  /**
   * 處理編輯行為
   */
  private handleEditing(action: Action, context: ActionContext): ActionResult {
    return {
      success: true,
      data: {
        operation: action.type,
        payload: action.payload
      }
    };
  }
  
  /**
   * 處理剪貼簿行為
   */
  private handleClipboard(action: Action, context: ActionContext): ActionResult {
    return {
      success: true,
      data: {
        operation: action.type
      }
    };
  }
  
  /**
   * 處理表格操作
   */
  private handleTableOperation(action: Action, context: ActionContext): ActionResult {
    switch (action.type) {
      case 'table.addRow':
        return this.tableOperationHandler.addRow(context);
      case 'table.deleteRow':
        return this.tableOperationHandler.deleteRow(context);
      case 'table.addTable':
        return this.tableOperationHandler.addTable(context);
      default:
        return { success: false, error: `Unhandled table operation: ${action.type}` };
    }
  }
  
  /**
   * 處理圖片查看器行為
   */
  private handleImageViewer(action: Action, context: ActionContext): ActionResult {
    return {
      success: true,
      data: {
        operation: action.type
      }
    };
  }
  
  /**
   * 訂閱特定 Action 的執行結果
   */
  subscribe(actionType: ActionType, callback: (result: ActionResult) => void): () => void {
    if (!this.subscribers.has(actionType)) {
      this.subscribers.set(actionType, []);
    }
    this.subscribers.get(actionType)!.push(callback);
    
    // 返回取消訂閱函數
    return () => {
      const callbacks = this.subscribers.get(actionType);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }
  
  /**
   * 通知訂閱者
   */
  private notifySubscribers(actionType: ActionType, result: ActionResult): void {
    const callbacks = this.subscribers.get(actionType);
    if (callbacks) {
      callbacks.forEach(cb => cb(result));
    }
  }
}

// ============================================
// Key Event Handler - 鍵盤事件處理器
// ============================================

export class KeyEventHandler {
  private dispatcher: ActionDispatcher;
  private bindings: KeyBinding[];
  
  constructor(dispatcher: ActionDispatcher, bindings: KeyBinding[]) {
    this.dispatcher = dispatcher;
    this.bindings = bindings;
  }
  
  /**
   * 更新快捷鍵配置
   */
  updateBindings(bindings: KeyBinding[]): void {
    this.bindings = bindings;
  }
  
  /**
   * 處理鍵盤事件
   */
  handleKeyEvent(event: KeyboardEvent, context: ActionContext): boolean {
    const target = event.target as HTMLElement;

    // ✨ Fix: 如果事件來自於輸入框 (Input, Textarea, Select) 或可編輯元素，
    // 且不是 Grid 內部的 CellEditor (通常 CellEditor 會阻止冒泡，但為了安全起見)，
    // 則忽略 Grid 的快捷鍵，讓瀏覽器處理預設行為 (如 Backspace 刪除文字)。
    const isInput = target.matches('input, textarea, select, [contenteditable="true"]');
    
    // 注意：Grid 的 CellEditor 在掛載時會 focus，此時 isInput 為 true。
    // 但 Grid 的 CellEditor 通常會自行處理按鍵或透過 stopPropagation。
    // 然而，當在 Modal 或 Toolbar 的輸入框時，我們必須讓按鍵通過。
    // 最簡單的方式：如果是在輸入框內，且不是 Escape (通常用於退出)，則忽略大部分 Grid 導航鍵。
    // 但因為 defaultKeyBindings 中很多都有 `!ctx.isEditing` 檢查，
    // 當 Modal 開啟時，Grid 的 isEditing 為 false，導致 Backspace 等被 Grid 捕獲。
    // 所以這裡必須強制返回 false。
    if (isInput) {
      return false;
    }

    const { key, ctrlKey, shiftKey, altKey, metaKey } = event;
    const cmdOrCtrl = ctrlKey || metaKey;
    
    // 尋找匹配的快捷鍵配置
    const binding = this.findMatchingBinding(
      key,
      { ctrl: cmdOrCtrl, shift: shiftKey, alt: altKey, meta: metaKey },
      context
    );
    
    if (!binding) {
      return false; // 沒有匹配的綁定
    }
    
    // 阻止預設行為
    if (binding.preventDefault) {
      event.preventDefault();
    }
    if (binding.stopPropagation) {
      event.stopPropagation();
    }
    
    // 構建 Action
    const action: Action = {
      type: binding.action,
      payload: binding.payload,
      context
    };
    
    // 分發 Action
    this.dispatcher.dispatch(action, context);
    
    return true; // 已處理
  }
  
  /**
   * 尋找匹配的快捷鍵配置
   */
  private findMatchingBinding(
    key: string,
    modifiers: { ctrl: boolean; shift: boolean; alt: boolean; meta: boolean },
    context: ActionContext
  ): KeyBinding | null {
    return this.bindings.find(binding => {
      // 檢查按鍵
      if (binding.key.toLowerCase() !== key.toLowerCase()) {
        return false;
      }
      
      // 檢查修飾鍵
      if (binding.ctrl && !modifiers.ctrl) return false;
      if (binding.shift && !modifiers.shift) return false;
      if (binding.alt && !modifiers.alt) return false;
      if (binding.meta && !modifiers.meta) return false;
      
      // 反向檢查：如果沒有要求修飾鍵，但實際有按下（除了已定義的），則不匹配
      if (!binding.ctrl && !binding.shift && !binding.alt && !binding.meta) {
        if (modifiers.ctrl || modifiers.shift || modifiers.alt || modifiers.meta) {
          return false;
        }
      }
      
      // 檢查 when 條件
      if (binding.when && !binding.when(context)) {
        return false;
      }
      
      return true;
    }) || null;
  }
}