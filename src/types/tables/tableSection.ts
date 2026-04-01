import { ColumnDefinition } from './columnDefinition';
import { CellValue } from './cellValue';

/**
 * Section 類型
 */
export type SectionType = 'header' | 'body' | 'footer';

/**
 * Data Grid - 統一的資料網格結構
 * Header 和 Body 都使用相同的 Data Grid 結構
 */
export interface DataGrid {
  fields: ColumnDefinition[];        // 欄位定義
  rows: Record<string, CellValue>[]; // 資料列（Header 只有 1 列）
  rowPolicy: 'static' | 'repeatable' | 'sampled' | 'derived';
}

/**
 * Table Section - 表格區塊
 */
export interface TableSection {
  type: SectionType;
  dataGrid?: DataGrid;  // Header/Body 有 DataGrid，Footer 沒有
  isCollapsed?: boolean;
}

/**
 * 新的 Table Instance 結構
 */
export interface TableInstanceV2 {
  id: string;
  tableType: TableType;
  definition: TableDefinitionV2;
  
  // 使用 Section 結構
  sections: {
    header?: TableSection;
    body: TableSection;
    footer?: TableSection;
  };
  
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    order: number;
    sourceTableId?: string;
  };
}

/**
 * 新的 Table Definition 結構
 */
export interface TableDefinitionV2 {
  type: TableType;
  label: string;
  instancePolicy: InstancePolicy;
  
  // Header Section 定義
  headerSection?: {
    fields: ColumnDefinition[];
    rowPolicy: 'static'; // Header 永遠是 static（單行）
  };
  
  // Body Section 定義
  bodySection: {
    fields: ColumnDefinition[];
    rowPolicy: 'static' | 'repeatable' | 'sampled' | 'derived';
    defaultRowCount?: number;
  };
  
  // Footer Section 定義（僅控制是否顯示）
  footerSection?: {
    showAddRowButton?: boolean;
    showCopyButton?: boolean;
    showDeleteButton?: boolean;
  };
}