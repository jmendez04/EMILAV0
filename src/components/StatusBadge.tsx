import React from 'react';
import { OrderStatus } from '../types.ts';
import { Clock, Wrench, CheckCircle2, PackageCheck, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '', showIcon = true }) => {
  switch (status) {
    case 'Pendiente':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 ${className}`}
        >
          {showIcon && <Clock className="w-3 h-3 text-amber-600 shrink-0" />}
          <span>Pendiente</span>
        </span>
      );
    case 'En Preparación':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#FBDAE3]/50 text-[#8E315E] border border-[#FAB2D7] ${className}`}
        >
          {showIcon && <Wrench className="w-3 h-3 text-[#8E315E] shrink-0" />}
          <span>En Preparación</span>
        </span>
      );
    case 'Listo para Entrega':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#65733D]/10 text-[#65733D] border border-[#65733D]/30 ${className}`}
        >
          {showIcon && <CheckCircle2 className="w-3 h-3 text-[#65733D] shrink-0" />}
          <span>Listo para Entrega</span>
        </span>
      );
    case 'Entregado':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 ${className}`}
        >
          {showIcon && <PackageCheck className="w-3 h-3 text-emerald-600 shrink-0" />}
          <span>Entregado</span>
        </span>
      );
    case 'Cancelado':
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#9B2C2C]/10 text-[#9B2C2C] border border-[#9B2C2C]/20 ${className}`}
        >
          {showIcon && <XCircle className="w-3 h-3 text-[#9B2C2C] shrink-0" />}
          <span>Cancelado</span>
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-gray-100 text-gray-700 ${className}`}>
          {status}
        </span>
      );
  }
};
