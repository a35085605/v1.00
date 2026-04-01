// src/domain/formatting/timeFormatter.ts
import { FormatResult, TimeFormatConfig } from '@/types/domain';

export class TimeFormatter {
  static format(minutes: number, config: TimeFormatConfig = { format: 'hh:mm', zeroPadding: true }): FormatResult {
    if (typeof minutes !== 'number' || isNaN(minutes) || minutes < 0) {
      return { formattedText: '00:00' };
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    let hoursStr = hours.toString();
    let minutesStr = remainingMinutes.toString();

    if (config.zeroPadding) {
      hoursStr = hoursStr.padStart(2, '0');
      minutesStr = minutesStr.padStart(2, '0');
    }

    return { formattedText: `${hoursStr}:${minutesStr}` };
  }
}