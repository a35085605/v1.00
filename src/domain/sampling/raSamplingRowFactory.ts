// src/domain/sampling/raSamplingRowFactory.ts

import { TableInstance, CellValue } from '@/types/tables';
import { SamplingSource } from './samplingRules/raSamplingRowFactory';
import { GlobalSamplingEngine } from './samplingEngine';

/**
 * RA 抽驗規則
 * 與 DC 抽驗共用全局抽驗引擎，確保抽驗一致性
 */
export class RASamplingRules {
  /**
   * 從每個 dcInverter 表格中按全局規則抽取一列
   * @deprecated 請使用 GlobalSamplingEngine.sampleFromDCInverter
   */
  static sampleFromDCInverter(tables: TableInstance[]): SamplingSource[] {
    return GlobalSamplingEngine.sampleFromDCInverter(tables);
  }

  /**
   * 建立 RA 抽驗資料列
   */
  static createRASamplingRow(
    source: SamplingSource,
    dcInverterTable: TableInstance
  ): Record<string, CellValue> {
    const sourceRow = dcInverterTable.bodyData[source.rowIndex];
    const panelName = dcInverterTable.headerData?.['panelName']?.formattedText || '';
    
    // 計算 Pmp = Vmp * Imp
    const vmp = Number(sourceRow.operatingVoltage?.rawValue) || 0;
    const imp = Number(sourceRow.current?.rawValue) || 0;
    const pmp = vmp * imp;

    return {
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
      moduleTemperature: sourceRow.moduleTemperature || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      irradiance: {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      voltageAtMaxPower: sourceRow.operatingVoltage || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      currentAtMaxPower: sourceRow.current || {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      maxPower: {
        rawValue: pmp,
        formattedText: `${pmp.toFixed(0)}W`,
        isGhost: pmp === 0
      },
      expectedIrradiance: {
        rawValue: null,
        formattedText: '',
        isGhost: true
      },
      ra: {
        rawValue: null,
        formattedText: '',
        isGhost: true
      }
    };
  }

  /**
   * 計算衍生欄位（期望日射量、RA）
   */
  static calculateDerivedFields(
    row: Record<string, CellValue>,
    stringCount: number | null,
    modulePower: number | null,
    expectedRa: number | null,
    irradiance: number | null
  ): Partial<Record<string, CellValue>> {
    const pmp = Number(row.maxPower?.rawValue) || 0;
    const stringCountVal = Number(stringCount) || 1;
    const modulePowerVal = Number(modulePower) || 1;
    const expectedRaVal = Number(expectedRa) || 1;
    const irradianceVal = Number(irradiance) || 1;

    // 期望日射量 = Pmp * 100000 / (串列數 * 模組功率 * 期望RA)
    const expectedIrradianceCalc = modulePower && expectedRa 
      ? pmp * 100000 / (stringCountVal * modulePowerVal * expectedRaVal)
      : null;

    // RA = Pmp * 100000 / (串列數 * 模組功率 * 日射量)
    const raCalc = modulePower && irradiance 
      ? pmp * 100000 / (stringCountVal * modulePowerVal * irradianceVal)
      : null;

    return {
      expectedIrradiance: {
        rawValue: expectedIrradianceCalc,
        formattedText: expectedIrradianceCalc !== null ? `${expectedIrradianceCalc.toFixed(0)}W/m²` : '',
        isGhost: expectedIrradianceCalc === null
      },
      ra: {
        rawValue: raCalc,
        formattedText: raCalc !== null ? `${raCalc.toFixed(1)}%` : '',
        isGhost: raCalc === null
      }
    };
  }
}