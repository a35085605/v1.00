// src/grid/engine/navigation/navigationEngine.ts

import {
  NavigationCommand,
  CellCoordinate,
  NavigationBoundary,
  FocusState,
} from '@/types/grid';
import { TableInstance } from '@/types/tables';

interface NavigationContext {
  tables: TableInstance[];
  currentTable: TableInstance;
  focusState: FocusState;
  rPairMode: boolean;
}

interface TransitionOptions {
  useLastFocused?: boolean;
  targetColIndex?: number | 'last';
  targetColKey?: string;
  targetRowIndex?: number | 'last';
  wrap?: boolean;
  tableTypeFilter?: string;
  maintainColumn?: boolean;
}

export class NavigationEngine {
  private rPairMode: boolean = false;

  setRPairMode(enabled: boolean): void {
    this.rPairMode = enabled;
  }

  navigate(
    command: NavigationCommand,
    currentPosition: CellCoordinate,
    context: NavigationContext
  ): CellCoordinate | null {
    this.setRPairMode(context.rPairMode);

    const boundary = this.detectBoundary(currentPosition, context);

    // ✅ 修復：R± Mode 優先處理（完全接管 Enter/Tab）
    if (this.rPairMode && this.isRPairApplicable(currentPosition, command, context)) {
      const result = this.handleRPairNavigation(command, currentPosition, context);
      if (result !== undefined) return result;
    }

    // 標準導航處理
    return this.handleStandardNavigation(command, currentPosition, boundary, context);
  }

  private detectBoundary(
    position: CellCoordinate,
    context: NavigationContext
  ): NavigationBoundary {
    const { currentTable } = context;
    if (!currentTable.definition) return 'internal';

    const isHeader = position.section === 'header';
    const headerFields = currentTable.definition.headerFields || [];
    const bodyFields = currentTable.definition.bodyFields || [];

    const maxCol = isHeader ? headerFields.length - 1 : bodyFields.length - 1;
    const maxRow = isHeader ? 0 : (currentTable.bodyData?.length || 0) - 1;

    if (maxCol < 0 || (maxRow < 0 && !isHeader)) return 'grid';

    const atTopEdge = position.rowIndex === 0;
    const atBottomEdge = position.rowIndex === maxRow;
    const atLeftEdge = position.colIndex === 0;
    const atRightEdge = position.colIndex === maxCol;

    if (isHeader) {
      if (atLeftEdge && atRightEdge) return 'header';
      if (atLeftEdge || atRightEdge) return 'header';
      return 'internal';
    }

    const atTopLeftCorner = atTopEdge && atLeftEdge;
    const atBottomRightCorner = atBottomEdge && atRightEdge;
    const atTopRightCorner = atTopEdge && atRightEdge;
    const atBottomLeftCorner = atBottomEdge && atLeftEdge;

    if (atTopLeftCorner || atBottomRightCorner || atTopRightCorner || atBottomLeftCorner) {
      return 'grid';
    }

    if (atTopEdge || atBottomEdge) return 'row';
    if (atLeftEdge || atRightEdge) return 'column';

    return 'internal';
  }

  // ✅ 修復：R± Mode 判斷更嚴格
  private isRPairApplicable(
    position: CellCoordinate,
    command: NavigationCommand,
    context: NavigationContext
  ): boolean {
    if (position.section !== 'body' || context.currentTable.tableType !== 'dcInverter') {
      return false;
    }

    const colDef = context.currentTable.definition.bodyFields[position.colIndex];
    const isRPairColumn = colDef?.key === 'rPlus' || colDef?.key === 'rMinus';
    const isApplicableKey = command.key === 'Enter' || command.key === 'Tab';

    return isRPairColumn && isApplicableKey;
  }

  // ============================================
  // ✅ 修復：R± Mode 導航（完全接管 Enter/Tab，限制在 Body）
  // ============================================
  private handleRPairNavigation(
    command: NavigationCommand,
    position: CellCoordinate,
    context: NavigationContext,
  ): CellCoordinate | null | undefined {
    const { key, shiftKey } = command;
    const { currentTable, tables } = context;

    const rPlusColIndex = currentTable.definition.bodyFields.findIndex(f => f.key === 'rPlus');
    const rMinusColIndex = currentTable.definition.bodyFields.findIndex(f => f.key === 'rMinus');

    if (rPlusColIndex === -1 || rMinusColIndex === -1) {
      return undefined;
    }

    const isRPlus = position.colIndex === rPlusColIndex;
    const isRMinus = position.colIndex === rMinusColIndex;
    const maxRow = (currentTable.bodyData?.length || 0) - 1;

    if (!isRPlus && !isRMinus) return undefined;

    // 確保輸入座標在 Body (雖然 isRPairApplicable 已檢查，但雙重保險)
    if (position.section !== 'body') return undefined;

    // ✅ Forward: R+ -> R- -> Next Row R+
    if (!shiftKey) {
      if (isRPlus) {
        // 強制指定 section: 'body'
        return { ...position, section: 'body', colIndex: rMinusColIndex };
      }

      if (isRMinus) {
        if (position.rowIndex < maxRow) {
          return {
            ...position,
            section: 'body', // 強制指定 section: 'body'
            rowIndex: position.rowIndex + 1,
            colIndex: rPlusColIndex
          };
        }

        // ✅ Last Row R- + Enter/Tab -> traverse to next dcInverter table
        const nextTable = this.findNextDcInverterTable(tables, currentTable.id);

        if (nextTable) {
          const nextRPlusIndex = nextTable.definition.bodyFields.findIndex(f => f.key === 'rPlus');
          const targetCol = Math.max(0, nextRPlusIndex === -1 ? 0 : nextRPlusIndex);
          return {
            tableId: nextTable.id,
            tableType: nextTable.tableType,
            section: 'body' as const, // 已經是 explicit body
            rowIndex: 0,
            colIndex: Math.min(targetCol, nextTable.definition.bodyFields.length - 1)
          };
        }

        return null; // ✅ noop（沒有下一個表格）
      }
    }

    // ✅ Backward: R- -> R+ -> Prev Row R-
    else {
      if (isRMinus) {
        // 強制指定 section: 'body'
        return { ...position, section: 'body', colIndex: rPlusColIndex };
      }

      if (isRPlus) {
        if (position.rowIndex > 0) {
          return {
            ...position,
            section: 'body', // 強制指定 section: 'body'
            rowIndex: position.rowIndex - 1,
            colIndex: rMinusColIndex
          };
        }

        // ✅ First Row R+ + Shift -> traverse to previous dcInverter table
        const prevTable = this.findPrevDcInverterTable(tables, currentTable.id);

        if (prevTable) {
          const prevMaxRow = Math.max(0, (prevTable.bodyData?.length || 1) - 1);
          const prevRMinusIndex = prevTable.definition.bodyFields.findIndex(f => f.key === 'rMinus');
          const targetCol = Math.max(0, prevRMinusIndex === -1 ? prevTable.definition.bodyFields.length - 1 : prevRMinusIndex);

          return {
            tableId: prevTable.id,
            tableType: prevTable.tableType,
            section: 'body' as const, // 已經是 explicit body
            rowIndex: prevMaxRow,
            colIndex: Math.min(targetCol, prevTable.definition.bodyFields.length - 1)
          };
        }

        return null; // ✅ noop（沒有上一個表格）
      }
    }

    return undefined;
  }

  private handleStandardNavigation(
    command: NavigationCommand,
    position: CellCoordinate,
    boundary: NavigationBoundary,
    context: NavigationContext
  ): CellCoordinate | null {
    const { key } = command;

    if (this.isArrowKey(key)) {
      return this.handleArrowNavigation(command, position, boundary, context);
    }
    if (key === 'Enter') {
      return this.handleEnterNavigation(command, position, boundary, context);
    }
    if (key === 'Tab') {
      return this.handleTabNavigation(command, position, boundary, context);
    }
    if (key === 'Home' || key === 'End') {
      return this.handleHomeEndNavigation(command, position, context);
    }
    if (key === 'PageUp' || key === 'PageDown') {
      return this.handlePageNavigation(command, position, context);
    }

    return position;
  }

  private isArrowKey = (key: string) =>
    ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key);

  // ============================================
  // Arrow 鍵 - 可 traverse（跨表格）
  // ============================================
  private handleArrowNavigation(
    command: NavigationCommand,
    pos: CellCoordinate,
    boundary: NavigationBoundary,
    ctx: NavigationContext
  ): CellCoordinate | null {
    const { key, ctrlKey } = command;
    const { currentTable } = ctx;

    // Ctrl + Arrow: Jump 至 column boundary
    if (ctrlKey) {
      if (key === 'ArrowUp') return this.jumpToColumnStart(pos, ctx);
      if (key === 'ArrowDown') return this.jumpToColumnEnd(pos, ctx);
      return pos;
    }

    const isHeader = pos.section === 'header';
    const headerMaxCol = (currentTable.definition.headerFields?.length || 1) - 1;
    const bodyMaxCol = (currentTable.definition.bodyFields?.length || 1) - 1;
    const bodyMaxRow = Math.max(0, (currentTable.bodyData?.length || 1) - 1);

    const maxCol = isHeader ? headerMaxCol : bodyMaxCol;
    const maxRow = isHeader ? 0 : bodyMaxRow;

    // Header 導航
    if (isHeader) {
      if (key === 'ArrowRight') {
        if (pos.colIndex < maxCol) {
          return { ...pos, colIndex: pos.colIndex + 1 };
        }
        return { ...pos, colIndex: 0 }; // loop
      }

      if (key === 'ArrowLeft') {
        if (pos.colIndex > 0) {
          return { ...pos, colIndex: pos.colIndex - 1 };
        }
        return { ...pos, colIndex: maxCol }; // loop
      }

      // ArrowUp/Down 在 Header 中 noop
      return null;
    }

    // Body 導航
    switch (key) {
      case 'ArrowUp':
        if (pos.rowIndex > 0) {
          return { ...pos, rowIndex: pos.rowIndex - 1 };
        }
        // 首行向上 traverse 至上一表格末行
        return this.transitionToPrevTable(pos, ctx, {
          targetRowIndex: 'last',
          maintainColumn: true
        });

      case 'ArrowDown':
        if (pos.rowIndex < maxRow) {
          return { ...pos, rowIndex: pos.rowIndex + 1 };
        }
        // traverse 至下一表格首行
        return this.transitionToNextTable(pos, ctx, {
          targetRowIndex: 0,
          maintainColumn: true
        });

      case 'ArrowRight':
        if (pos.colIndex < maxCol) {
          return { ...pos, colIndex: pos.colIndex + 1 };
        }
        // 右邊界：wrap 至下一行首格
        if (pos.rowIndex < maxRow) {
          return { ...pos, rowIndex: pos.rowIndex + 1, colIndex: 0 };
        } else {
          // traverse 至下一表格首格
          return this.transitionToNextTable(pos, ctx, {
            targetColIndex: 0,
            targetRowIndex: 0
          });
        }

      case 'ArrowLeft':
        if (pos.colIndex > 0) {
          return { ...pos, colIndex: pos.colIndex - 1 };
        }
        // 左邊界：wrap 至上一行末格
        if (pos.rowIndex > 0) {
          return { ...pos, rowIndex: pos.rowIndex - 1, colIndex: maxCol };
        } else {
          // traverse 至上一表格末格
          return this.transitionToPrevTable(pos, ctx, {
            targetColIndex: 'last',
            targetRowIndex: 'last'
          });
        }
    }

    return pos;
  }

  // ============================================
  // ✅ 修復：Enter - gridBoundary: noop，columnBoundary: wrap
  // ============================================
  private handleEnterNavigation(
    command: NavigationCommand,
    pos: CellCoordinate,
    boundary: NavigationBoundary,
    ctx: NavigationContext
  ): CellCoordinate | null {
    const { shiftKey, ctrlKey } = command;
    const maxRow = Math.max(0, (ctx.currentTable.bodyData?.length || 1) - 1);
    const bodyMaxCol = Math.max(0, ctx.currentTable.definition.bodyFields.length - 1);
    const headerMaxCol = (ctx.currentTable.definition.headerFields?.length || 1) - 1;

    // Header Enter
    if (pos.section === 'header') {
      if (!shiftKey) {
        // Header Enter → transition 至 current grid first cell
        const lastFocus = ctx.focusState.lastFocusedByTable[ctx.currentTable.id];
        const targetCol = (lastFocus && lastFocus.section === 'body' && lastFocus.colIndex <= bodyMaxCol)
          ? lastFocus.colIndex
          : 0;

        return {
          tableId: pos.tableId,
          tableType: pos.tableType,
          section: 'body',
          rowIndex: 0,
          colIndex: Math.min(targetCol, bodyMaxCol)
        };
      } else {
        // Shift+Enter in header -> noop
        return null;
      }
    }

    // ✅ Body Enter（修復邏輯）
    if (!shiftKey && !ctrlKey) {
      // Forward: row+1 when possible
      if (pos.rowIndex < maxRow) {
        return { ...pos, rowIndex: pos.rowIndex + 1 };
      }

      // ✅ 修復：欄邊界（Last Row）-> wrap 到下一欄首格
      if (pos.colIndex < bodyMaxCol) {
        return { ...pos, rowIndex: 0, colIndex: pos.colIndex + 1 };
      }

      // ✅ 修復：Grid 邊界（Last Row + Last Column）-> noop
      return null;
    }

    if (shiftKey) {
      // Backward
      if (pos.rowIndex > 0) {
        return { ...pos, rowIndex: pos.rowIndex - 1 };
      }

      // ✅ 修復：首行 Shift+Enter -> wrap 至上一欄最後一列
      if (pos.colIndex > 0) {
        return { ...pos, rowIndex: maxRow, colIndex: pos.colIndex - 1 };
      }

      // ✅ 修復：Grid 邊界（First Row + First Column）-> noop
      return null;
    }

    return pos;
  }

  // ============================================
  // ✅ 修復：Tab - gridBoundary: noop
  // ============================================
  private handleTabNavigation(
    command: NavigationCommand,
    pos: CellCoordinate,
    boundary: NavigationBoundary,
    ctx: NavigationContext
  ): CellCoordinate | null {
    const { shiftKey } = command;
    const { currentTable } = ctx;

    const isHeader = pos.section === 'header';
    const maxCol = isHeader
      ? (currentTable.definition.headerFields?.length || 1) - 1
      : currentTable.definition.bodyFields.length - 1;
    const maxRow = isHeader ? 0 : Math.max(0, (currentTable.bodyData?.length || 1) - 1);
    const bodyMaxCol = currentTable.definition.bodyFields.length - 1;

    if (!shiftKey) {
      // Forward Tab
      if (isHeader) {
        if (pos.colIndex < maxCol) {
          return { ...pos, colIndex: pos.colIndex + 1 };
        }

        // Tab from header -> transition to body first cell
        const lastFocus = ctx.focusState.lastFocusedByTable[currentTable.id];
        const targetCol = (lastFocus && lastFocus.section === 'body' && lastFocus.colIndex <= bodyMaxCol)
          ? lastFocus.colIndex
          : 0;

        return {
          tableId: pos.tableId,
          tableType: pos.tableType,
          section: 'body',
          rowIndex: 0,
          colIndex: Math.min(targetCol, bodyMaxCol)
        };
      }

      // ✅ Body Forward Tab
      if (pos.colIndex < maxCol) {
        return { ...pos, colIndex: pos.colIndex + 1 };
      }

      // ✅ 修復：行尾 Tab -> wrap 至下一行首格（如果還有下一行）
      if (pos.rowIndex < maxRow) {
        return { ...pos, rowIndex: pos.rowIndex + 1, colIndex: 0 };
      }

      // ✅ 修復：Grid 邊界（Last Row + Last Column）-> noop
      return null;

    } else {
      // Backward Tab
      if (isHeader) {
        if (pos.colIndex > 0) {
          return { ...pos, colIndex: pos.colIndex - 1 };
        }

        // Header 首格 Shift+Tab = noop
        return null;
      }

      // ✅ Body Backward Tab
      if (pos.colIndex > 0) {
        return { ...pos, colIndex: pos.colIndex - 1 };
      }

      // ✅ 修復：行首 Shift+Tab -> wrap 至上一行末格（如果還有上一行）
      if (pos.rowIndex > 0) {
        return { ...pos, rowIndex: pos.rowIndex - 1, colIndex: maxCol };
      }

      // ✅ 修復：Grid 邊界（First Row + First Column）-> noop
      return null;
    }
  }

  // ============================================
  // Home/End
  // ============================================
  private handleHomeEndNavigation(
    command: NavigationCommand,
    pos: CellCoordinate,
    ctx: NavigationContext
  ): CellCoordinate | null {
    const { key, ctrlKey } = command;
    const { currentTable } = ctx;

    const isHeader = pos.section === 'header';
    const maxCol = isHeader
      ? (currentTable.definition.headerFields?.length || 1) - 1
      : currentTable.definition.bodyFields.length - 1;
    const maxRow = Math.max(0, (currentTable.bodyData?.length || 1) - 1);

    if (ctrlKey) {
      // Ctrl+Home/End: Grid 首/末格（Body）
      return key === 'Home'
        ? { ...pos, section: 'body', rowIndex: 0, colIndex: 0 }
        : { ...pos, section: 'body', rowIndex: maxRow, colIndex: maxCol };
    }

    // Home/End: Row 首/末格
    return { ...pos, colIndex: key === 'Home' ? 0 : maxCol };
  }

  // ============================================
  // PageUp/Down - 直接 traverse
  // ============================================
  private handlePageNavigation(
    command: NavigationCommand,
    pos: CellCoordinate,
    ctx: NavigationContext
  ): CellCoordinate | null {
    const { key } = command;

    if (key === 'PageDown') {
      return this.transitionToNextTable(pos, ctx, {
        maintainColumn: true,
        targetRowIndex: 0
      });
    }

    if (key === 'PageUp') {
      return this.transitionToPrevTable(pos, ctx, {
        maintainColumn: true,
        targetRowIndex: 'last'
      });
    }

    return pos;
  }

  // ============================================
  // Helper: Jump to column start/end
  // ============================================
  private jumpToColumnStart(pos: CellCoordinate, ctx: NavigationContext): CellCoordinate {
    return { ...pos, section: 'body', rowIndex: 0 };
  }

  private jumpToColumnEnd(pos: CellCoordinate, ctx: NavigationContext): CellCoordinate {
    const maxRow = Math.max(0, (ctx.currentTable.bodyData?.length || 1) - 1);
    return { ...pos, section: 'body', rowIndex: maxRow };
  }

  // ============================================
  // Helpers: 表格切換
  // ============================================
  private transitionToNextTable(
    pos: CellCoordinate,
    ctx: NavigationContext,
    options: TransitionOptions = {}
  ): CellCoordinate | null {
    const { tables, focusState } = ctx;
    let currentIndex = tables.findIndex(t => t.id === pos.tableId);

    if (currentIndex === -1 || currentIndex >= tables.length - 1) {
      return null;
    }

    let nextTable: TableInstance | undefined;
    if (options.tableTypeFilter) {
      for (let i = currentIndex + 1; i < tables.length; i++) {
        if (tables[i].tableType === options.tableTypeFilter) {
          nextTable = tables[i];
          break;
        }
      }
      if (!nextTable) return null;
    } else {
      nextTable = tables[currentIndex + 1];
    }

    if (!nextTable.definition) return null;

    const maxCol = nextTable.definition.bodyFields.length - 1;
    const maxRow = Math.max(0, (nextTable.bodyData?.length || 1) - 1);

    if (options.useLastFocused) {
      const lastFocus = focusState.lastFocusedByTable[nextTable.id];
      if (lastFocus) return lastFocus;
    }

    let targetCol = options.maintainColumn ? pos.colIndex : 0;
    if (options.targetColIndex !== undefined) {
      targetCol = options.targetColIndex === 'last' ? maxCol : options.targetColIndex;
    }

    let targetRow = 0;
    if (options.targetRowIndex !== undefined) {
      targetRow = options.targetRowIndex === 'last' ? maxRow : options.targetRowIndex;
    }

    return {
      tableId: nextTable.id,
      tableType: nextTable.tableType,
      section: 'body',
      rowIndex: Math.max(0, Math.min(targetRow, maxRow)),
      colIndex: Math.min(targetCol, maxCol),
    };
  }

  private transitionToPrevTable(
    pos: CellCoordinate,
    ctx: NavigationContext,
    options: TransitionOptions = {}
  ): CellCoordinate | null {
    const { tables, focusState } = ctx;
    let currentIndex = tables.findIndex(t => t.id === pos.tableId);

    if (currentIndex <= 0) {
      return null;
    }

    let prevTable: TableInstance | undefined;
    if (options.tableTypeFilter) {
      for (let i = currentIndex - 1; i >= 0; i--) {
        if (tables[i].tableType === options.tableTypeFilter) {
          prevTable = tables[i];
          break;
        }
      }
      if (!prevTable) return null;
    } else {
      prevTable = tables[currentIndex - 1];
    }

    if (!prevTable.definition) return null;

    const maxRow = Math.max(0, (prevTable.bodyData?.length || 1) - 1);
    const maxCol = Math.max(0, prevTable.definition.bodyFields.length - 1);

    if (options.useLastFocused) {
      const lastFocus = focusState.lastFocusedByTable[prevTable.id];
      if (lastFocus) return lastFocus;
    }

    let targetCol = options.maintainColumn ? pos.colIndex : maxCol;
    if (options.targetColIndex !== undefined) {
      targetCol = options.targetColIndex === 'last' ? maxCol : options.targetColIndex;
    }

    let targetRow = maxRow;
    if (options.targetRowIndex !== undefined) {
      targetRow = options.targetRowIndex === 'last' ? maxRow : options.targetRowIndex;
    }

    return {
      tableId: prevTable.id,
      tableType: prevTable.tableType,
      section: 'body',
      rowIndex: Math.max(0, Math.min(targetRow, maxRow)),
      colIndex: Math.min(targetCol, maxCol),
    };
  }

  private findNextDcInverterTable(
    tables: TableInstance[],
    currentTableId: string
  ): TableInstance | null {
    const currentIndex = tables.findIndex(t => t.id === currentTableId);
    if (currentIndex === -1) return null;

    for (let i = currentIndex + 1; i < tables.length; i++) {
      if (tables[i].tableType === 'dcInverter') {
        return tables[i];
      }
    }

    return null;
  }

  private findPrevDcInverterTable(
    tables: TableInstance[],
    currentTableId: string
  ): TableInstance | null {
    const currentIndex = tables.findIndex(t => t.id === currentTableId);
    if (currentIndex === -1) return null;

    for (let i = currentIndex - 1; i >= 0; i--) {
      if (tables[i].tableType === 'dcInverter') {
        return tables[i];
      }
    }

    return null;
  }
}