// src/domain/parsing/timeParser.ts
import { ParseResult, TimeParseConfig } from '@/types/domain';

export class TimeParser {
  static parse(input: string, config: TimeParseConfig = { format: '24hour', outputUnit: 'minutes' }): ParseResult<number> {
    if (!input || typeof input !== 'string') {
      return { rawValue: 0, isValid: false, error: 'Invalid input' };
    }

    // 只保留最前方四位數字，其餘截斷
    const digits = input.replace(/\D/g, '').substring(0, 4);
    
    if (digits.length === 0) {
      return { rawValue: 0, isValid: false, error: 'No digits found' };
    }

    let hours: number;
    let minutes: number;

    if (digits.length <= 2) {
      // 630 -> 6:30, 8 -> 0:08
      hours = parseInt(digits, 10);
      minutes = 30; // 預設分鐘
      if (hours > 23) {
        hours = Math.floor(hours / 10);
        minutes = (parseInt(digits, 10) % 10) * 10;
      }
    } else if (digits.length === 3) {
      // 630 -> 6:30
      hours = parseInt(digits.substring(0, 1), 10);
      minutes = parseInt(digits.substring(1, 3), 10);
    } else {
      // 2045 -> 20:45, 0805 -> 08:05
      hours = parseInt(digits.substring(0, 2), 10);
      minutes = parseInt(digits.substring(2, 4), 10);
    }

    // 驗證時間範圍
    if (hours > 23 || minutes > 59) {
      return { rawValue: 0, isValid: false, error: 'Invalid time range' };
    }

    // 轉換為從午夜起的分鐘數
    const totalMinutes = hours * 60 + minutes;
    return { rawValue: totalMinutes, isValid: true };
  }
}