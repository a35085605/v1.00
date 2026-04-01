// src/types/domain/parsingTypes.ts  
import { SmartDecimalMode } from './dataTypes';

export interface NumberParseConfig {
  precision?: number;
  allowNegative?: boolean;
  smartDecimalMode?: boolean;
}

export interface TimeParseConfig {
  format: '24hour';
  outputUnit: 'minutes'; // 從午夜起的分鐘數
}

export interface ParseContext {
  columnDefinition: any; // 參考 ColumnDefinition
  smartDecimalMode: SmartDecimalMode;
}

export interface ParseResult<T = any> {
  rawValue: T;
  isValid: boolean;
  error?: string;
}