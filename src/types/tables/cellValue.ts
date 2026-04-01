// src/types/tables/cellValue.ts
export interface CellValue {
  rawValue: number | string | null;  // 原始值，用於計算與儲存
  formattedText: string;             // 顯示文字，包含單位與格式
  isGhost?: boolean;                 // 是否為 Ghost Text
}