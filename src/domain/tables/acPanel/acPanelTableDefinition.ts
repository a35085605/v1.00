// src/domain/tables/acPanel/acPanelTableDefinition.ts
import { TableDefinition } from '@/types/tables';

export const acPanelTableDefinition: TableDefinition = {
  type: 'acPanel',
  label: 'AC 箱表',
  instancePolicy: 'static',
  rowPolicy: 'static',
  defaultRowCount: 1,
  headerFields: [
    {
      index: 0,
      key: 'period',
      label: '期數',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'input'
    }
  ],
  bodyFields: [
    {
      index: 0,
      key: 'voltageRS',
      label: 'R-S',
      dataType: 'number',
      unit: 'V',
      precision: 1,
      formatPattern: '0.0 V',
      dataSource: 'input'
    },
    {
      index: 1,
      key: 'voltageST',
      label: 'S-T',
      dataType: 'number',
      unit: 'V',
      precision: 1,
      formatPattern: '0.0 V',
      dataSource: 'input'
    },
    {
      index: 2,
      key: 'voltageRT',
      label: 'R-T',
      dataType: 'number',
      unit: 'V',
      precision: 1,
      formatPattern: '0.0 V',
      dataSource: 'input'
    },
    {
      index: 3,
      key: 'voltageRN',
      label: 'R-N',
      dataType: 'number',
      unit: 'V',
      precision: 1,
      formatPattern: '0.0 V',
      dataSource: 'input'
    },
    {
      index: 4,
      key: 'voltageSN',
      label: 'S-N',
      dataType: 'number',
      unit: 'V',
      precision: 1,
      formatPattern: '0.0 V',
      dataSource: 'input'
    },
    {
      index: 5,
      key: 'voltageTN',
      label: 'T-N',
      dataType: 'number',
      unit: 'V',
      precision: 1,
      formatPattern: '0.0 V',
      dataSource: 'input'
    },
    {
      index: 6,
      key: 'currentR',
      label: 'R',
      dataType: 'number',
      unit: 'A',
      precision: 1,
      formatPattern: '0.0 A',
      dataSource: 'input'
    },
    {
      index: 7,
      key: 'currentS',
      label: 'S',
      dataType: 'number',
      unit: 'A',
      precision: 1,
      formatPattern: '0.0 A',
      dataSource: 'input'
    },
    {
      index: 8,
      key: 'currentT',
      label: 'T',
      dataType: 'number',
      unit: 'A',
      precision: 1,
      formatPattern: '0.0 A',
      dataSource: 'input'
    },
    {
      index: 9,
      key: 'groundResistance',
      label: '接地電阻',
      dataType: 'number',
      unit: 'Ω',
      precision: 2,
      formatPattern: '0.00 Ω',
      dataSource: 'input'
    }
  ]
};