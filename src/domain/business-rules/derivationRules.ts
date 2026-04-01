// src/domain/business-rules/derivationRules.ts
import { TableInstance, CellValue } from '@/types/tables';
import { viTableDefinition } from '@/domain/tables/voltageCurrentTest';
import { vrTableDefinition } from '@/domain/tables/voltageResistanceTest';

export class DerivationRules {
  /**
   * 建立 VI 測試資料列
   */
  static createVIRow(
    dcInverterTable: TableInstance,
    rowIndex: number
  ): Record<string, CellValue> {
    const sourceRow = dcInverterTable.bodyData[rowIndex];
    const panelName = dcInverterTable.headerData?.['panelName']?.formattedText || '';

    return {
      stringIndex: {
        rawValue: `${panelName}-${rowIndex + 1}`,
        formattedText: `${panelName}-${rowIndex + 1}`,
        isGhost: false
      },
      current: sourceRow.current || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      openCircuitVoltage: sourceRow.openCircuitVoltage || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      }
    };
  }

  /**
   * 建立 VR 測試資料列
   */
  static createVRRow(
    dcInverterTable: TableInstance,
    rowIndex: number
  ): Record<string, CellValue> {
    const sourceRow = dcInverterTable.bodyData[rowIndex];
    const panelName = dcInverterTable.headerData?.['panelName']?.formattedText || '';

    return {
      stringIndex: {
        rawValue: `${panelName}-${rowIndex + 1}`,
        formattedText: `${panelName}-${rowIndex + 1}`,
        isGhost: false
      },
      stringCount: sourceRow.stringCount || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      unitString: {
        rawValue: '串',
        formattedText: '串',
        isGhost: false
      },
      // 修改：重新格式化，移除單位 (Precision 0)
      measuredVoltage: sourceRow.operatingVoltage?.rawValue != null ? {
        rawValue: sourceRow.operatingVoltage.rawValue,
        formattedText: Number(sourceRow.operatingVoltage.rawValue).toFixed(0),
        isGhost: false
      } : {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      unitVolt: {
        rawValue: 'V',
        formattedText: 'V',
        isGhost: false
      },
      // 修改：重新格式化，移除單位 (Precision 1)
      rPlus: sourceRow.rPlus?.rawValue != null ? {
        rawValue: sourceRow.rPlus.rawValue,
        formattedText: Number(sourceRow.rPlus.rawValue).toFixed(1),
        isGhost: false
      } : {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      unitOhmPlus: {
        rawValue: 'Ω',
        formattedText: 'Ω',
        isGhost: false
      },
      // 修改：重新格式化，移除單位 (Precision 1)
      rMinus: sourceRow.rMinus?.rawValue != null ? {
        rawValue: sourceRow.rMinus.rawValue,
        formattedText: Number(sourceRow.rMinus.rawValue).toFixed(1),
        isGhost: false
      } : {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      unitOhmMinus: {
        rawValue: 'Ω',
        formattedText: 'Ω',
        isGhost: false
      }
    };
  }

  /**
   * 從所有 dcInverter 表格衍生 VI 和 VR 表格
   */
  static deriveAllTables(dcInverterTables: TableInstance[]): {
    viTables: TableInstance[];
    vrTables: TableInstance[];
  } {
    const viTables: TableInstance[] = [];
    const vrTables: TableInstance[] = [];

    dcInverterTables.forEach(dcTable => {
      // 為每個 dcInverter 表格創建對應的 VI 表格
      const viTable: TableInstance = {
        id: `vi-${dcTable.id}`,
        tableType: 'voltageCurrentTest',
        definition: viTableDefinition,
        headerData: {
          panelName: dcTable.headerData?.['panelName'] || {
            rawValue: null,
            formattedText: '',
            isGhost: true
          }
        },
        bodyData: dcTable.bodyData.map((_, idx) => 
          this.createVIRow(dcTable, idx)
        ),
        metadata: {
          createdAt: new Date(),
          updatedAt: new Date(),
          order: dcTable.metadata.order,
          sourceTableId: dcTable.id
        }
      };

      // 為每個 dcInverter 表格創建對應的 VR 表格
      const vrTable: TableInstance = {
        id: `vr-${dcTable.id}`,
        tableType: 'voltageResistanceTest',
        definition: vrTableDefinition,
        headerData: {
          panelName: dcTable.headerData?.['panelName'] || {
            rawValue: null,
            formattedText: '',
            isGhost: true
          }
        },
        bodyData: dcTable.bodyData.map((_, idx) => 
          this.createVRRow(dcTable, idx)
        ),
        metadata: {
          createdAt: new Date(),
          updatedAt: new Date(),
          order: dcTable.metadata.order,
          sourceTableId: dcTable.id
        }
      };

      viTables.push(viTable);
      vrTables.push(vrTable);
    });

    return { viTables, vrTables };
  }
}