// src/domain/tables/dcSampling/dcSamplingTableDefinition.ts

import { TableDefinition } from '@/types/tables';

export const dcSamplingTableDefinition: TableDefinition = {
  type: 'dcSampling',
  label: 'DC 抽驗表',
  instancePolicy: 'static',
  rowPolicy: 'sampled',
  bodyFields: [
    {
      index: 0,
      key: 'panelName',
      label: '箱體',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'derived',
      dependencies: ['dcInverter.headerData.panelName']
    },
    {
      index: 1,
      key: 'stringIndex',
      label: '串列編號',
      dataType: 'string',
      formatPattern: '',
      dataSource: 'derived',
      dependencies: ['dcInverter.headerData.panelName', 'rowIndex'],
      formula: '${panelName}-${rowIndex + 1}'
    },
    {
      index: 2,
      key: 'measurementTime',
      label: '量測時間',
      dataType: 'time',
      formatPattern: 'hh:mm',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.measurementTime']
    },
    {
      index: 3,
      key: 'openCircuitVoltage',
      label: '開路電壓',
      dataType: 'number',
      unit: 'V',
      precision: 0,
      formatPattern: '0 V',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.openCircuitVoltage']
    },
    {
      index: 4,
      key: 'samplingResistance',
      label: '抽驗電阻',
      dataType: 'number',
      unit: 'Ω',
      precision: 2,
      formatPattern: '0.00 Ω',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.rPlus']
    },
    {
      index: 5,
      key: 'samplingCurrent',
      label: '抽驗電流',
      dataType: 'number',
      unit: 'A',
      precision: 1,
      formatPattern: '0.0 A',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.current']
    },
    {
      index: 6,
      key: 'samplingVoltage',
      label: '抽驗電壓',
      dataType: 'number',
      unit: 'V',
      precision: 0,
      formatPattern: '0 V',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.operatingVoltage']
    }
  ]
};