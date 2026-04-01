// src/types/domain/formattingTypes.ts
export interface NumberFormatConfig {
  unit?: string;
  precision?: number;
  appendUnit?: boolean;  // 是否自動補上單位
  zeroPadding?: boolean; // 是否自動補零
}

export interface TimeFormatConfig {
  format: 'hh:mm';
  zeroPadding: boolean;
}

export interface FormatContext {
  columnDefinition: any;
  isGhost?: boolean;
}

export interface FormatResult {
  formattedText: string;
  unit?: string;
}