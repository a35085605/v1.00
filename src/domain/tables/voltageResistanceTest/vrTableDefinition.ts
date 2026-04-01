// src/domain/tables/voltageResistanceTest/vrTableDefinition.ts

import { TableDefinition } from '@/types/tables';

export const vrTableDefinition: TableDefinition = {
  type: 'voltageResistanceTest',
  label: 'VR 測試表',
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
      key: 'stringCount',
      label: '串列數',
      dataType: 'number',
      precision: 0,
      formatPattern: '0',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.stringCount']
    },
    {
      index: 2,
      key: 'unitString',
      label: '串',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'static'
    },
    {
      index: 3,
      key: 'measuredVoltage',
      label: '測量電壓',
      dataType: 'number',
      precision: 0,
      formatPattern: '0',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.operatingVoltage']
    },
    {
      index: 4,
      key: 'unitVolt',
      label: '伏特',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'static'
    },
    {
      index: 5,
      key: 'rPlus',
      label: '阻抗 R+',
      dataType: 'number',
      precision: 2,
      formatPattern: '0.00',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.rPlus']
    },
    {
      index: 6,
      key: 'unitOhmPlus',
      label: '歐姆',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'static'
    },
    {
      index: 7,
      key: 'rMinus',
      label: '阻抗 R-',
      dataType: 'number',
      precision: 2,
      formatPattern: '0.00',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.rMinus']
    },
    {
      index: 8,
      key: 'unitOhmMinus',
      label: '歐姆',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'static'
    }
  ]
};