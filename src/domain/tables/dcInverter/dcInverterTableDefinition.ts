// src/domain/tables/dcInverter/dcInverterTableDefinition.ts
import { TableDefinition } from '@/types/tables';

export const dcInverterTableDefinition: TableDefinition = {
  type: 'dcInverter',
  label: 'DC&INV 表',
  instancePolicy: 'repeatable',
  rowPolicy: 'repeatable',
  defaultRowCount: 3,
  headerFields: [
    {
      index: 0,
      key: 'panelName',
      label: '箱體名稱',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'input'
    },
    {
      index: 1,
      key: 'groundResistance',
      label: '接地電阻',
      dataType: 'number',
      unit: 'Ω',
      precision: 2,
      formatPattern: '0.00 Ω',
      dataSource: 'input'
    }
  ],
  bodyFields: [
    {
      index: 0,
      key: 'stringCount',
      label: '串列數',
      dataType: 'number',
      precision: 0,
      formatPattern: '0',
      dataSource: 'input'
    },
    {
      index: 1,
      key: 'measurementTime',
      label: '量測時間',
      dataType: 'time',
      formatPattern: 'hh:mm',
      dataSource: 'input'
    },
    {
      index: 2,
      key: 'moduleTemperature',
      label: '模組溫度',
      dataType: 'number',
      unit: '℃',
      precision: 0,
      formatPattern: '0 ℃',
      dataSource: 'input'
    },
    {
      index: 3,
      key: 'current',
      label: '電流',
      dataType: 'number',
      unit: 'A',
      precision: 1,
      formatPattern: '0.0 A',
      dataSource: 'input'
    },
    {
      index: 4,
      key: 'operatingVoltage',
      label: '工作電壓',
      dataType: 'number',
      unit: 'V',
      precision: 0,
      formatPattern: '0 V',
      dataSource: 'input'
    },
    {
      index: 5,
      key: 'openCircuitVoltage',
      label: '開路電壓',
      dataType: 'number',
      unit: 'V',
      precision: 0,
      formatPattern: '0 V',
      dataSource: 'input'
    },
    {
      index: 6,
      key: 'rPlus',
      label: '阻抗 R+',
      dataType: 'number',
      unit: 'Ω',
      precision: 1,
      formatPattern: '0.0 Ω',
      dataSource: 'input'
    },
    {
      index: 7,
      key: 'rMinus',
      label: '阻抗 R-',
      dataType: 'number',
      unit: 'Ω',
      precision: 1,
      formatPattern: '0.0 Ω',
      dataSource: 'input'
    }
  ]
};