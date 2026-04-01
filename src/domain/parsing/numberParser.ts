// src/domain/parsing/numberParser.ts
import { ParseResult, NumberParseConfig } from '@/types/domain';

export class NumberParser {
  static parse(input: string, config: NumberParseConfig = {}): ParseResult<number> {
    if (!input || typeof input !== 'string') {
      return { rawValue: 0, isValid: false, error: 'Invalid input' };
    }

    // Smart Decimal 模式處理
    if (config.smartDecimalMode && config.precision && config.precision > 0) {
      const integerSequence = input.replace(/[^\d]/g, '');
      if (integerSequence.length > 0) {
        const number = parseInt(integerSequence, 10);
        const divisor = Math.pow(10, config.precision);
        const rawValue = number / divisor;
        return { rawValue, isValid: true };
      }
    }

    // 一般數字解析：保留數字和首個小數點
    let cleanInput = '';
    let hasDecimal = false;
    
    for (const char of input) {
      if (/\d/.test(char)) {
        cleanInput += char;
      } else if (char === '.' && !hasDecimal) {
        cleanInput += char;
        hasDecimal = true;
      }
      // 忽略所有其他字符（正負號、單位等）
    }

    if (cleanInput === '' || cleanInput === '.') {
      return { rawValue: 0, isValid: false, error: 'No valid number found' };
    }

    const parsed = parseFloat(cleanInput);
    if (isNaN(parsed)) {
      return { rawValue: 0, isValid: false, error: 'Invalid number format' };
    }

    // 根據精度進行截斷（不四捨五入）
    let result = parsed;
    if (config.precision !== undefined && config.precision >= 0) {
      const multiplier = Math.pow(10, config.precision);
      result = Math.floor(parsed * multiplier) / multiplier;
    }

    return { rawValue: result, isValid: true };
  }
}