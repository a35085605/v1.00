// src/store/slices/dataInputSlice.ts
import { StateCreator } from 'zustand';
import { TableInstance, CellValue } from '@/types/tables';
import { SmartDecimalMode, RPairMode } from '@/types/domain';
import { createAcPanelInstance, createDcInverterInstance } from '../initialization';
import { NumberFormatter, TimeFormatter } from '@/domain/formatting';
import type { RootStore } from '../rootStore';

export interface DataInputState {
  acPanel: TableInstance | null;
  dcInverterTables: TableInstance[];
  smartDecimalMode: SmartDecimalMode;
  rPairMode: RPairMode;
  activeTableId: string | null;
  isLoading: boolean;
  error: string | null;
  isTableConfiguratorOpen: boolean;
  enterMovesDownMode: boolean;
}

export interface DataInputActions {
  initializeAcPanel: () => void;
  addDcInverterTable: () => string;
  removeDcInverterTable: (tableId: string) => void;
  reorderDcInverterTables: (fromIndex: number, toIndex: number) => void;
  updateCellValue: (tableId: string, section: 'header' | 'body', rowIndex: number, colKey: string, value: any) => void;
  addRow: (tableId: string) => void;
  removeRow: (tableId: string, rowIndex: number) => void;
  setDcInverterTableRows: (tableId: string, rowCount: number) => void;
  setSmartDecimalMode: (mode: SmartDecimalMode) => void;
  setRPairMode: (mode: RPairMode) => void;
  setActiveTable: (tableId: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setTableConfiguratorOpen: (isOpen: boolean) => void;
  cleanupEmptyRows: (tableId: string) => void;
  setEnterMovesDownMode: (enabled: boolean) => void;
}

export type DataInputSlice = DataInputState & DataInputActions;

export const createDataInputSlice: StateCreator<RootStore, [], [], DataInputSlice> = (set, get) => ({
  acPanel: null,
  dcInverterTables: [],
  smartDecimalMode: {
    enabled: false,
    previewMode: 'off'
  },
  rPairMode: {
    enabled: false,
    activeFields: ['rPlus', 'rMinus']
  },
  activeTableId: null,
  isLoading: false,
  error: null,
  isTableConfiguratorOpen: false,
  enterMovesDownMode: false,

  initializeAcPanel: () => {
    set({ acPanel: createAcPanelInstance() });
  },

  addDcInverterTable: () => {
    const state = get();
    const newTable = createDcInverterInstance(state.dcInverterTables.length);
    set({
      dcInverterTables: [...state.dcInverterTables, newTable]
    });
    return newTable.id;
  },

  removeDcInverterTable: (tableId: string) => {
    set((state) => ({
      dcInverterTables: state.dcInverterTables.filter(table => table.id !== tableId)
    }));
  },

  reorderDcInverterTables: (fromIndex: number, toIndex: number) => {
    set((state) => {
      const tables = [...state.dcInverterTables];
      const [movedTable] = tables.splice(fromIndex, 1);
      tables.splice(toIndex, 0, movedTable);
      tables.forEach((table, index) => {
        table.metadata.order = index;
      });
      return { dcInverterTables: tables };
    });
  },

  updateCellValue: (tableId: string, section: 'header' | 'body', rowIndex: number, colKey: string, value: any) => {
    console.log('📝 updateCellValue 被呼叫:', { tableId, section, rowIndex, colKey, value });
    
    // 特殊處理：RA Sampling Header 欄位
    if (tableId === 'ra-sampling-1' && section === 'header') {
      console.log('🎯 檢測到 RA Header 更新，呼叫專用處理');
      get().updateRAHeaderData(colKey, value);
      return;
    }

    // 特殊處理：RA Sampling Body irradiance 欄位
    if (tableId === 'ra-sampling-1' && section === 'body' && colKey === 'irradiance') {
      console.log('🎯 檢測到 RA irradiance 更新，呼叫專用處理');
      get().updateRAIrradiance(rowIndex, value);
      return;
    }

    set((state) => {
      // 找到對應的欄位定義
      const getFieldDefinition = (tableId: string, section: string, colKey: string) => {
        let table = null;
        if (state.acPanel?.id === tableId) {
          table = state.acPanel;
        } else {
          table = state.dcInverterTables.find(t => t.id === tableId);
        }
        
        if (!table?.definition) return null;
        
        const fields = section === 'header' 
          ? table.definition.headerFields 
          : table.definition.bodyFields;
        
        return fields?.find(f => f.key === colKey);
      };

      const field = getFieldDefinition(tableId, section, colKey);
      
      // 格式化值
      let formattedText = value?.toString() || '';
      if (field && value !== null && value !== undefined && value !== '') {
        if (field.dataType === 'number') {
          const result = NumberFormatter.format(value, {
            unit: field.unit,
            precision: field.precision,
            appendUnit: true
          });
          formattedText = result.formattedText;
        } else if (field.dataType === 'time') {
          const result = TimeFormatter.format(value, {
            format: 'hh:mm',
            zeroPadding: true
          });
          formattedText = result.formattedText;
        }
      }

      const cellValue: CellValue = {
        rawValue: value,
        formattedText,
        isGhost: value === null || value === undefined || value === ''
      };

      // 更新 AC Panel
      if (state.acPanel?.id === tableId) {
        const updatedAcPanel = { ...state.acPanel };
        
        if (section === 'header') {
          updatedAcPanel.headerData = {
            ...updatedAcPanel.headerData,
            [colKey]: cellValue
          };
        } else {
          updatedAcPanel.bodyData = updatedAcPanel.bodyData.map((row, idx) => 
            idx === rowIndex ? { ...row, [colKey]: cellValue } : row
          );
        }
        updatedAcPanel.metadata.updatedAt = new Date();
        return { acPanel: updatedAcPanel };
      }

      // 更新 DC Inverter 表格
      const dcInverterTables = state.dcInverterTables.map(table => {
        if (table.id === tableId) {
          const updatedTable = { ...table };
          
          if (section === 'header') {
            updatedTable.headerData = {
              ...updatedTable.headerData,
              [colKey]: cellValue
            };
          } else {
            updatedTable.bodyData = updatedTable.bodyData.map((row, idx) =>
              idx === rowIndex ? { ...row, [colKey]: cellValue } : row
            );
          }
          updatedTable.metadata.updatedAt = new Date();
          return updatedTable;
        }
        return table;
      });

      return { dcInverterTables };
    });
  },

  addRow: (tableId: string) => {
    set((state) => {
      const dcInverterTables = state.dcInverterTables.map(table => {
        if (table.id === tableId && table.definition) {
          const newRow = Object.fromEntries(
            table.definition.bodyFields.map(field => [
              field.key,
              { rawValue: null, formattedText: '', isGhost: true }
            ])
          );
          return {
            ...table,
            bodyData: [...table.bodyData, newRow],
            metadata: { ...table.metadata, updatedAt: new Date() }
          };
        }
        return table;
      });
      return { dcInverterTables };
    });
  },

  removeRow: (tableId: string, rowIndex: number) => {
    set((state) => {
      const dcInverterTables = state.dcInverterTables.map(table => {
        if (table.id === tableId && table.bodyData.length > 1) {
          const newBodyData = [...table.bodyData];
          newBodyData.splice(rowIndex, 1);
          return {
            ...table,
            bodyData: newBodyData,
            metadata: { ...table.metadata, updatedAt: new Date() }
          };
        }
        return table;
      });
      return { dcInverterTables };
    });
  },

  setDcInverterTableRows: (tableId: string, rowCount: number) => {
    set((state) => {
      const dcInverterTables = state.dcInverterTables.map(table => {
        if (table.id === tableId && table.definition) {
          const currentCount = table.bodyData.length;
          if (currentCount === rowCount) return table;

          let newBodyData = [...table.bodyData];
          if (rowCount > currentCount) {
            const rowsToAdd = rowCount - currentCount;
            for (let i = 0; i < rowsToAdd; i++) {
              const newRow = Object.fromEntries(
                table.definition.bodyFields.map(field => [
                  field.key,
                  { rawValue: null, formattedText: '', isGhost: true }
                ])
              );
              newBodyData.push(newRow);
            }
          } else {
            newBodyData = newBodyData.slice(0, rowCount);
          }

          return {
            ...table,
            bodyData: newBodyData,
            metadata: { ...table.metadata, updatedAt: new Date() }
          };
        }
        return table;
      });
      return { dcInverterTables };
    });
  },

  setSmartDecimalMode: (mode: SmartDecimalMode) => {
    set({ smartDecimalMode: mode });
  },

  setRPairMode: (mode: RPairMode) => {
    set({ rPairMode: mode });
  },

  setActiveTable: (tableId: string | null) => {
    set({ activeTableId: tableId });
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },

  setError: (error: string | null) => {
    set({ error });
  },
  
  setTableConfiguratorOpen: (isOpen: boolean) => {
    set({ isTableConfiguratorOpen: isOpen });
  },

  cleanupEmptyRows: (tableId: string) => {
    set((state) => {
      const dcInverterTables = state.dcInverterTables.map(table => {
        if (table.id !== tableId || !table.definition) return table;
        
        // 檢查每一行是否為空（所有欄位都是 ghost）
        const nonEmptyRows = table.bodyData.filter(row => {
          return table.definition.bodyFields.some(field => {
            const cellValue = row[field.key];
            return cellValue && !cellValue.isGhost;
          });
        });
        
        // 至少保留 1 行
        const finalRows = nonEmptyRows.length > 0 ? nonEmptyRows : [table.bodyData[0]];
        
        return {
          ...table,
          bodyData: finalRows,
          metadata: { ...table.metadata, updatedAt: new Date() }
        };
      });
      
      return { dcInverterTables };
    });
  },
  
  setEnterMovesDownMode: (enabled: boolean) => {
    set({ enterMovesDownMode: enabled });
  },

});