// src/domain/sampling/dcSamplingRowFactory.ts

import { TableInstance, CellValue } from '@/types/tables';
import { GlobalSamplingEngine } from './samplingEngine';

export interface SamplingSource {
  tableId: string;
  rowIndex: number;
}

export class DcSamplingRules {
  static sampleFromDCInverter(tables: TableInstance[]): SamplingSource[] {
    return GlobalSamplingEngine.sampleFromDCInverter(tables);
  }

  static createDCSamplingRow(
    source: SamplingSource,
    dcInverterTable: TableInstance
  ): Record<string, CellValue> {
    const sourceRow = dcInverterTable.bodyData[source.rowIndex];
    const panelName = dcInverterTable.headerData?.['panelName']?.formattedText || '';

    return {
      panelName: dcInverterTable.headerData?.['panelName'] || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      stringIndex: {
        rawValue: `${panelName}-${source.rowIndex + 1}`,
        formattedText: `${panelName}-${source.rowIndex + 1}`,
        isGhost: false
      },
      measurementTime: sourceRow.measurementTime || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      openCircuitVoltage: sourceRow.openCircuitVoltage || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      samplingResistance: sourceRow.rPlus || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      samplingCurrent: sourceRow.current || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      samplingVoltage: sourceRow.operatingVoltage || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      }
    };
  }
}