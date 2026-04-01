// src/types/tables/tableInstance.ts  
import { TableType, TableDefinition } from './tableDefinition';
import { CellValue } from './cellValue';

export interface TableInstance {
  id: string;                              // 實例的唯一ID
  tableType: TableType;                    // 表格類型
  definition: TableDefinition;
  headerData?: Record<string, CellValue>;  // 表頭區域的資料 (可選)
  bodyData: Record<string, CellValue>[];   // 表身區域的資料 (多行)
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    order: number; // 用於排序多個同類型 Table
    sourceTableId?: string; // 對於 derived 表格，記錄來源表格 ID
  };
}