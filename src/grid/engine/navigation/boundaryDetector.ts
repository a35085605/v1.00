// src/grid/engine/navigation/boundaryDetector.ts
import { CellCoordinate, NavigationBoundary } from '@/types/grid';

export class BoundaryDetector {
  static detectBoundary(
    position: CellCoordinate,
    tableData: any, // TableInstance[]
    multiSelectionActive: boolean = false,
    rPairMode: boolean = false
  ): NavigationBoundary {
    
    if (multiSelectionActive) {
      return 'select';
    }

    if (rPairMode && this.isInRPairFields(position)) {
      return 'rPair';
    }

    // 檢查是否在表格邊界
    if (this.isAtGridBoundary(position, tableData)) {
      return 'grid';
    }

    if (this.isAtRowBoundary(position, tableData)) {
      return 'row';  
    }

    if (this.isAtColumnBoundary(position, tableData)) {
      return 'column';
    }

    if (this.isAtHeaderBoundary(position)) {
      return 'header';
    }

    return 'internal';
  }

  private static isInRPairFields(position: CellCoordinate): boolean {
    return position.colIndex === 6 || position.colIndex === 7;
  }

  private static isAtGridBoundary(position: CellCoordinate, tableData: any): boolean {
    // 實作邏輯：檢查是否在表格的第一個或最後一個 cell
    return false; // 簡化實作
  }

  private static isAtRowBoundary(position: CellCoordinate, tableData: any): boolean {
    // 實作邏輯：檢查是否在行的開始或結束
    return false; // 簡化實作  
  }

  private static isAtColumnBoundary(position: CellCoordinate, tableData: any): boolean {
    // 實作邏輯：檢查是否在列的開始或結束
    return false; // 簡化實作
  }

  private static isAtHeaderBoundary(position: CellCoordinate): boolean {
    return position.section === 'header';
  }
}