// src/utils/table/domUtils.ts
import { CellCoordinate } from '@/types/grid';

/**
 * Generates a unique data attribute for a cell based on its coordinate.
 */
export const getCellDataAttr = (coord: CellCoordinate) => {
  return `[data-cell-id="${coord.tableId}-${coord.section}-${coord.rowIndex}-${coord.colIndex}"]`;
};

/**
 * Finds and returns a cell's DOM element using its coordinate.
 */
export const getCellElement = (coord: CellCoordinate): HTMLElement | null => {
  if (!coord) return null;
  return document.querySelector(getCellDataAttr(coord));
};