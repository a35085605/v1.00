// src/grid/engine/clipboard/clipboardEngine.ts
import { CellValue } from '@/types/tables';

export class ClipboardEngine {
  private static readonly TSV_MIME_TYPE = 'text/plain';
  
  static async copyToClipboard(cells: CellValue[][]): Promise<void> {
    const tsvData = this.cellsToTSV(cells);
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(tsvData);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = tsvData;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      throw new Error('無法複製到剪貼簿');
    }
  }

  static async pasteFromClipboard(): Promise<CellValue[][]> {
    try {
      let tsvData: string;
      
      if (navigator.clipboard && navigator.clipboard.readText) {
        tsvData = await navigator.clipboard.readText();
      } else {
        throw new Error('瀏覽器不支援剪貼簿讀取');
      }
      
      return this.tsvToCells(tsvData);
    } catch (error) {
      console.error('Failed to paste from clipboard:', error);
      throw new Error('無法從剪貼簿貼上');
    }
  }

  private static cellsToTSV(cells: CellValue[][]): string {
    return cells
      .map(row => 
        row.map(cell => cell.rawValue?.toString() || '').join('\t')
      )
      .join('\n');
  }

  private static tsvToCells(tsvData: string): CellValue[][] {
    return tsvData
      .split('\n')
      .filter(row => row.trim() !== '')
      .map(row => 
        row.split('\t').map(cellText => ({
          rawValue: cellText.trim() || null,
          formattedText: cellText.trim() || '',
          isGhost: !cellText.trim()
        }))
      );
  }
}