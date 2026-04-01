// src/domain/sampling/samplingEngine.ts

import { TableInstance } from '@/types/tables';

/**
 * 全局抽驗引擎
 * 支援傳入 Seed 以確保結果可重現或重新隨機
 */
export class GlobalSamplingEngine {
  
  /**
   * 生成偽隨機數生成器（基於指定 SEED）
   */
  private static seededRandom(seed: number) {
    let state = seed;
    return () => {
      // LCG (Linear Congruential Generator)
      state = (state * 1664525 + 1013904223) % 4294967296;
      return state / 4294967296;
    };
  }

  /**
   * 計算全局抽驗索引
   */
  static calculateGlobalSampling(
    tableCount: number,
    rowCounts: number[],
    seed: number
  ): number[] {
    if (tableCount === 0 || rowCounts.length === 0) {
      return [];
    }

    // 結合配置 hash 與 seed，確保配置改變時結果也會變，
    // 但如果 seed 沒變且配置沒變，結果就維持一致。
    const configHash = this.hashConfig(tableCount, rowCounts);
    const finalSeed = seed + configHash;
    const random = this.seededRandom(finalSeed);

    return rowCounts.map(rowCount => {
      if (rowCount === 0) return 0;
      return Math.floor(random() * rowCount);
    });
  }

  /**
   * 從 DC&INV 表格群計算全局抽驗
   */
  static sampleFromDCInverter(
    dcInverterTables: TableInstance[],
    seed: number
  ): Array<{ tableId: string; rowIndex: number }> {
    const tableCount = dcInverterTables.length;
    const rowCounts = dcInverterTables.map(t => t.bodyData.length);

    const sampledIndices = this.calculateGlobalSampling(tableCount, rowCounts, seed);

    return dcInverterTables.map((table, idx) => ({
      tableId: table.id,
      rowIndex: sampledIndices[idx]
    }));
  }

  /**
   * 配置雜湊
   */
  private static hashConfig(tableCount: number, rowCounts: number[]): number {
    let hash = tableCount * 31;
    rowCounts.forEach(count => {
      hash = (hash * 31 + count) % 4294967296;
    });
    return hash;
  }

  /**
   * 檢查配置是否變更
   */
  static isConfigChanged(
    oldTableCount: number,
    oldRowCounts: number[],
    newTableCount: number,
    newRowCounts: number[]
  ): boolean {
    if (oldTableCount !== newTableCount) return true;
    if (oldRowCounts.length !== newRowCounts.length) return true;
    
    return oldRowCounts.some((count, idx) => count !== newRowCounts[idx]);
  }

  /**
   * 取得抽驗說明文字
   */
  static getSamplingDescription(
    tableCount: number,
    rowCounts: number[],
    seed: number
  ): string {
    const sampledIndices = this.calculateGlobalSampling(tableCount, rowCounts, seed);
    
    return sampledIndices
      .map((rowIdx, tableIdx) => 
        `表格 ${tableIdx + 1}: 第 ${rowIdx + 1} 行`
      )
      .join(', ');
  }
}