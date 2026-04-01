// src/types/tables/columnDefinition.ts
export type DataSource = 
  | 'static'   // 唯讀，靜態值
  | 'input'    // 使用者直接輸入
  | 'derived'; // 衍生自其它表

export type DataType = 
  | 'string'
  | 'number'
  | 'time';

export interface ColumnDefinition {
  index: number;           // 欄位編號
  key: string;             // 識別碼
  label: string;           // 顯示名稱
  dataType: DataType;      // 資料型態
  unit?: string;           // 單位
  precision?: number;      // 對於數字類型，定義小數點後的位數
  formatPattern?: string;  // 顯示格式
  dataSource: DataSource;  // 資料來源
  dependencies?: string[]; // 依賴的其他欄位路徑
  formula?: string;        // 計算公式
}