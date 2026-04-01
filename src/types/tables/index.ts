// src/types/tables/index.ts
export type {
  TableType,
  InstancePolicy,
  RowPolicy,
  TableDefinition
} from './tableDefinition';

export type {
  DataSource,
  DataType,
  ColumnDefinition
} from './columnDefinition';

export type { CellValue } from './cellValue';
export type { TableInstance } from './tableInstance';

// 匯出所有表格定義
export { acPanelTableDefinition } from '@/domain/tables/acPanel';
export { dcInverterTableDefinition } from '@/domain/tables/dcInverter';
export { dcSamplingTableDefinition } from '@/domain/tables/dcSampling';
export { raSamplingTableDefinition } from '@/domain/tables/raSampling';
export { viTableDefinition } from '@/domain/tables/voltageCurrentTest';
export { vrTableDefinition } from '@/domain/tables/voltageResistanceTest';