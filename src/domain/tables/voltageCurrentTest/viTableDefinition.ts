// src/domain/tables/voltageCurrentTest/viTableDefinition.ts

import { TableDefinition } from '@/types/tables';

export const viTableDefinition: TableDefinition = {
  type: 'voltageCurrentTest',
  label: 'VI 測試表',
  instancePolicy: 'derived',
  rowPolicy: 'derived',
  headerFields: [
    {
      index: 0,
      key: 'panelName',
      label: '箱體名稱',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'derived',
      dependencies: ['dcInverter.headerData.panelName']
    }
  ],
  bodyFields: [
    {
      index: 0,
      key: 'stringIndex',
      label: '串列編號',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'derived',
      dependencies: ['dcInverter.headerData.panelName', 'rowIndex']
    },
    {
      index: 1,
      key: 'current',
      label: '電流',
      dataType: 'number',
      unit: 'A',
      precision: 1,
      formatPattern: '0.0 A',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.current']
    },
    {
      index: 2,
      key: 'openCircuitVoltage',
      label: '開路電壓',
      dataType: 'number',
      unit: 'V',
      precision: 0,
      formatPattern: '0 V',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.openCircuitVoltage']
    }
  ]
};