import React from 'react';
import { Copy, Check } from 'lucide-react';
import { useClipboard } from '@/hooks/useClipboard';
import { Button } from './Button';

interface TableCopyButtonProps {
  tableId: string;
  className?: string;
}

export const TableCopyButton: React.FC<TableCopyButtonProps> = ({ tableId, className = '' }) => {
  const { copyTable } = useClipboard();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    const success = await copyTable(tableId, { includeUnits: true });
    if (!success) return;

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCopy}
      title="複製表格（含單位）"
      className={className}
    >
      {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
      {copied ? '已複製' : '複製（含單位）'}
    </Button>
  );
};
