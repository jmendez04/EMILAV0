import React from 'react';
import { AlertTriangle, X, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary' | 'warning';
  isLoading?: boolean;
  showReasonInput?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  reasonValue?: string;
  onReasonChange?: (val: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'primary',
  isLoading = false,
  showReasonInput = false,
  reasonLabel = 'Motivo',
  reasonPlaceholder = 'Escriba el motivo...',
  reasonValue = '',
  onReasonChange,
  onConfirm,
  onClose,
}) => {
  if (!isOpen) return null;

  const isDanger = variant === 'danger';
  const isWarning = variant === 'warning';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={!isLoading ? onClose : undefined}
          className="fixed inset-0 bg-[#3A2D33]/40 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#FBDAE3] z-10"
          id="confirm-dialog"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isDanger
                    ? 'bg-[#9B2C2C]/10 text-[#9B2C2C]'
                    : isWarning
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-[#FBDAE3] text-[#8E315E]'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#3A2D33] font-display">{title}</h3>
            </div>
            {!isLoading && (
              <button
                id="btn-close-confirm-modal"
                onClick={onClose}
                className="text-[#6D5C64] hover:text-[#3A2D33] p-1.5 rounded-lg hover:bg-[#FFF7FA] transition-colors"
                aria-label="Cerrar modal"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <p className="mt-3 text-sm text-[#6D5C64] leading-relaxed">{description}</p>

          {showReasonInput && (
            <div className="mt-4">
              <label className="block text-xs font-semibold text-[#3A2D33] uppercase tracking-wider mb-1.5">
                {reasonLabel}
              </label>
              <textarea
                id="confirm-modal-reason-input"
                value={reasonValue}
                onChange={e => onReasonChange?.(e.target.value)}
                placeholder={reasonPlaceholder}
                rows={3}
                className="w-full text-sm p-3 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] focus:ring-1 focus:ring-[#8E315E] outline-none transition-all placeholder:text-[#6D5C64]/50 bg-[#FFF7FA]/50"
                disabled={isLoading}
              />
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              id="btn-cancel-confirm-modal"
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-[#6D5C64] hover:bg-gray-50 text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {cancelText}
            </button>
            <button
              id="btn-execute-confirm-modal"
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className={`px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                isDanger
                  ? 'bg-[#9B2C2C] hover:bg-[#7d2323] shadow-[#9B2C2C]/20'
                  : isWarning
                  ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
                  : 'bg-[#8E315E] hover:bg-[#7A294F] shadow-[#8E315E]/20'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Procesando...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{confirmText}</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
