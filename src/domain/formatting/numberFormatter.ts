// src/domain/formatting/numberFormatter.ts
import { FormatResult, NumberFormatConfig } from '@/types/domain';

export class NumberFormatter {
  static format(value: number, config: NumberFormatConfig = {}): FormatResult {
    if (typeof value !== 'number' || isNaN(value)) {
      return { formattedText: '0' };
    }

    let formatted = value.toString();

    // 處理精度
    if (config.precision !== undefined && config.precision >= 0) {
      formatted = value.toFixed(config.precision);
    }

    // 自動補上單位
    if (config.appendUnit !== false && config.unit) {
      formatted += `${config.unit}`;
    }

    return { 
      formattedText: formatted,
      unit: config.unit 
    };
  }

  static formatSmartDecimalPreview(integerSequence: string, precision: number): string {
    if (!integerSequence || precision <= 0) return '';
    
    const number = parseInt(integerSequence, 10);
    const divisor = Math.pow(10, precision);
    const preview = number / divisor;
    
    return preview.toFixed(precision);
  }
}