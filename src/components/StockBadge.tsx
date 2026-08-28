import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface StockBadgeProps {
  stock: number;
  minStock?: number;
  unit?: string;
  className?: string;
}

export const StockBadge: React.FC<StockBadgeProps> = ({
  stock,
  minStock = 5,
  unit = 'uds',
  className = '',
}) => {
  const isCritical = stock <= 0;
  const isLow = stock > 0 && stock <= minStock;

  if (isCritical) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#9B2C2C]/10 text-[#9B2C2C] border border-[#9B2C2C]/30 ${className}`}
      >
        <AlertCircle className="w-3 h-3 shrink-0" />
        <span>Agotado (0 {unit})</span>
      </span>
    );
  }

  if (isLow) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 ${className}`}
      >
        <AlertCircle className="w-3 h-3 text-amber-700 shrink-0" />
        <span>Bajo: {stock} {unit}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#65733D]/15 text-[#65733D] border border-[#65733D]/30 ${className}`}
    >
      <CheckCircle2 className="w-3 h-3 shrink-0" />
      <span>{stock} {unit} disp.</span>
    </span>
  );
};
