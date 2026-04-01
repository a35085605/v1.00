// src/types/tables/tableDefinition.ts
import { ColumnDefinition } from './columnDefinition';

export type TableType = 
  | 'acPanel'                // AC 箱表
  | 'dcInverter'             // DC&INV 表
  | 'dcSampling'             // DC 抽驗表
  | 'raSampling'             // RA 抽驗表
  | 'voltageCurrentTest'     // VI 測試表
  | 'voltageResistanceTest'  // VR 測試表

export type InstancePolicy = 
  | 'static'                 // 唯一，不可新增刪除
  | 'repeatable'             // 可新增、刪除、重排
  | 'derived';               // 衍生自其它表

export type RowPolicy = 
  | 'static'                 // 固定單列
  | 'repeatable'             // Row 可增刪
  | 'sampled'                // 從其它表隨機抽驗
  | 'derived';               // 衍生自其它表

export interface TableDefinition {
  type: TableType;
  label: string;
  instancePolicy: InstancePolicy;
  rowPolicy: RowPolicy;
  defaultRowCount?: number;
  headerFields?: ColumnDefinition[];
  bodyFields: ColumnDefinition[];
}