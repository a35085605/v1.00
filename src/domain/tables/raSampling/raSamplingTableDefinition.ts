// src/domain/tables/raSampling/raSamplingTableDefinition.ts

import { TableDefinition } from '@/types/tables';

export const raSamplingTableDefinition: TableDefinition = {
  type: 'raSampling',
  label: 'RA 抽驗表',
  instancePolicy: 'static',
  rowPolicy: 'sampled',
  headerFields: [
    {
      index: 0,
      key: 'modulePower',
      label: '模組功率',
      dataType: 'number',
      unit: 'W',
      precision: 0,
      formatPattern: '0 W',
      dataSource: 'input'
    },
    {
      index: 1,
      key: 'expectedRa',
      label: '期望 RA',
      dataType: 'number',
      unit: '%',
      precision: 1,
      formatPattern: '0.0 %',
      dataSource: 'input'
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
      key: 'measurementTime',
      label: '量測時間',
      dataType: 'time',
      formatPattern: 'hh:mm',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.measurementTime']
    },
    {
      index: 2,
      key: 'moduleTemperature',
      label: '模組溫度',
      dataType: 'number',
      unit: '℃',
      precision: 0,
      formatPattern: '0 ℃',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.moduleTemperature']
    },
    {
      index: 3,
      key: 'irradiance',
      label: '日射量',
      dataType: 'number',
      unit: 'W/m²',
      precision: 0,
      formatPattern: '0 W/m²',
      dataSource: 'input'
    },
    {
      index: 4,
      key: 'voltageAtMaxPower',
      label: 'Vmp',
      dataType: 'number',
      unit: 'V',
      precision: 0,
      formatPattern: '0 V',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.operatingVoltage']
    },
    {
      index: 5,
      key: 'currentAtMaxPower',
      label: 'Imp',
      dataType: 'number',
      unit: 'A',
      precision: 1,
      formatPattern: '0.0 A',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.current']
    },
    {
      index: 6,
      key: 'maxPower',
      label: 'Pmp',
      dataType: 'number',
      unit: 'W',
      precision: 0,
      formatPattern: '0 W',
      dataSource: 'derived',
      dependencies: ['dcInverter.bodyData.operatingVoltage', 'dcInverter.bodyData.current'],
      formula: 'operatingVoltage * current'
    },
    {
      index: 7,
      key: 'ra',
      label: 'RA',
      dataType: 'number',
      unit: '%',
      precision: 1,
      formatPattern: '0.0 %',
      dataSource: 'derived',
      dependencies: ['maxPower', 'dcInverter.bodyData.stringCount', 'raSampling.headerData.modulePower', 'irradiance'],
      formula: 'maxPower * 100000 / (stringCount * modulePower * irradiance)'
    },
    {
      index: 8,
      key: 'expectedIrradiance',
      label: '期望日射量',
      dataType: 'number',
      unit: 'W/m²',
      precision: 0,
      formatPattern: '0 W/m²',
      dataSource: 'derived',
      dependencies: ['maxPower', 'dcInverter.bodyData.stringCount', 'raSampling.headerData.modulePower', 'raSampling.headerData.expectedRa'],
      formula: 'maxPower * 100000 / (stringCount * modulePower * expectedRa)'
    }
  ]
};