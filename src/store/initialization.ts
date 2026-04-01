// src/store/initialization.ts
import { TableInstance } from '@/types/tables';
import { acPanelTableDefinition, dcInverterTableDefinition } from '@/domain';
import { TableInstanceV2, DataGrid } from '@/types/tables';
import { acPanelTableDefinition, dcInverterTableDefinition } from '@/domain';

/**
 * 創建 AC Panel 表格實例
 */
export const createAcPanelInstance = (): TableInstance => {
  return {
    id: 'ac-panel-1',
    tableType: 'acPanel',
    definition: acPanelTableDefinition,
    headerData: {
      period: {
        rawValue: null,
        formattedText: '',
        isGhost: true
      }
    },
    bodyData: [
      // 初始化一行空白資料
      Object.fromEntries(
        acPanelTableDefinition.bodyFields.map(field => [
          field.key,
          {
            rawValue: null,
            formattedText: '',
            isGhost: true
          }
        ])
      )
    ],
    metadata: {
      createdAt: new Date(),
      updatedAt: new Date(),
      order: 0
    }
  };
};

/**
 * 創建 DC&INV 表格實例
 */
export const createDcInverterInstance = (order: number = 0): TableInstance => {
  const tableId = `dc-inverter-${Date.now()}-${order}`;
  const defaultName = `${order + 1}`; // 自動編號名稱
  
  return {
    id: tableId,
    tableType: 'dcInverter',
    definition: dcInverterTableDefinition,
    headerData: {
      panelName: {
        rawValue: defaultName,
        formattedText: defaultName,
        isGhost: false // 不是 ghost，有預設值
      },
      groundResistance: {
        rawValue: null,
        formattedText: '',
        isGhost: true
      }
    },
    bodyData: Array.from({ length: 1 }, () => // 初始化只建立 1 Row
      Object.fromEntries(
        dcInverterTableDefinition.bodyFields.map(field => [
          field.key,
          {
            rawValue: null,
            formattedText: '',
            isGhost: true
          }
        ])
      )
    ),
    metadata: {
      createdAt: new Date(),
      updatedAt: new Date(),
      order
    }
  };
};

/**
 * 建立空的 Data Grid
 */
const createEmptyDataGrid = (
  fields: ColumnDefinition[],
  rowCount: number = 1
): DataGrid => ({
  fields,
  rows: Array.from({ length: rowCount }, () =>
    Object.fromEntries(
      fields.map(field => [
        field.key,
        { rawValue: null, formattedText: '', isGhost: true }
      ])
    )
  ),
  rowPolicy: 'static'
});

/**
 * 建立 DC&INV 表格實例（使用新結構）
 */
export const createDcInverterInstanceV2 = (order: number = 0): TableInstanceV2 => {
  const tableId = `dc-inverter-${Date.now()}-${order}`;
  const definition = dcInverterTableDefinition;
  const defaultName = `${order + 1}`;

  return {
    id: tableId,
    tableType: 'dcInverter',
    definition: {
      ...definition,
      headerSection: {
        fields: definition.headerFields || [],
        rowPolicy: 'static'
      },
      bodySection: {
        fields: definition.bodyFields,
        rowPolicy: definition.rowPolicy,
        defaultRowCount: definition.defaultRowCount
      },
      footerSection: {
        showAddRowButton: true,
        showCopyButton: true,
        showDeleteButton: true
      }
    },
    sections: {
      header: {
        type: 'header',
        dataGrid: definition.headerFields ? {
          fields: definition.headerFields,
          rows: [{
            panelName: { rawValue: defaultName, formattedText: defaultName, isGhost: false },
            groundResistance: { rawValue: null, formattedText: '', isGhost: true }
          }],
          rowPolicy: 'static'
        } : undefined
      },
      body: {
        type: 'body',
        dataGrid: {
          fields: definition.bodyFields,
          rows: [createEmptyDataGrid(definition.bodyFields, 1).rows[0]],
          rowPolicy: 'repeatable'
        }
      },
      footer: {
        type: 'footer'
        // 沒有 dataGrid
      }
    },
    metadata: {
      createdAt: new Date(),
      updatedAt: new Date(),
      order
    }
  };
};

// ============================================
// Migration Helper - 從舊結構轉換到新結構
// ============================================

import { TableInstance } from '@/types/tables'; // 舊的類型

export const migrateTableInstance = (oldTable: TableInstance): TableInstanceV2 => {
  const definition = oldTable.definition;
  
  return {
    id: oldTable.id,
    tableType: oldTable.tableType,
    definition: {
      type: definition.type,
      label: definition.label,
      instancePolicy: definition.instancePolicy,
      headerSection: definition.headerFields ? {
        fields: definition.headerFields,
        rowPolicy: 'static'
      } : undefined,
      bodySection: {
        fields: definition.bodyFields,
        rowPolicy: definition.rowPolicy,
        defaultRowCount: definition.defaultRowCount
      },
      footerSection: {
        showAddRowButton: definition.rowPolicy === 'repeatable',
        showCopyButton: true,
        showDeleteButton: definition.instancePolicy === 'repeatable'
      }
    },
    sections: {
      header: definition.headerFields && oldTable.headerData ? {
        type: 'header',
        dataGrid: {
          fields: definition.headerFields,
          rows: [oldTable.headerData],  // 轉換為單行陣列
          rowPolicy: 'static'
        }
      } : undefined,
      body: {
        type: 'body',
        dataGrid: {
          fields: definition.bodyFields,
          rows: oldTable.bodyData,
          rowPolicy: definition.rowPolicy
        }
      },
      footer: {
        type: 'footer'
      }
    },
    metadata: oldTable.metadata
  };
};

// 反向轉換（如果需要向後兼容）
export const demigateTableInstance = (newTable: TableInstanceV2): TableInstance => {
  return {
    id: newTable.id,
    tableType: newTable.tableType,
    definition: {
      type: newTable.definition.type,
      label: newTable.definition.label,
      instancePolicy: newTable.definition.instancePolicy,
      rowPolicy: newTable.definition.bodySection.rowPolicy,
      defaultRowCount: newTable.definition.bodySection.defaultRowCount,
      headerFields: newTable.definition.headerSection?.fields,
      bodyFields: newTable.definition.bodySection.fields
    },
    headerData: newTable.sections.header?.dataGrid?.rows[0],
    bodyData: newTable.sections.body?.dataGrid?.rows || [],
    metadata: newTable.metadata
  };
};