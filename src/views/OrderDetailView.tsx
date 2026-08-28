import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { ConfirmModal } from '../components/ConfirmModal.tsx';
import {
  ArrowLeft,
  Printer,
  Edit2,
  XCircle,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  User,
  Heart,
  MessageSquare,
  DollarSign,
  Loader2,
  Flower2,
  Wrench,
} from 'lucide-react';
import { Order, OrderStatus } from '../types.ts';

interface OrderDetailViewProps {
  orderId: string;
  onNavigate: (view: string, params?: any) => void;
}

export const OrderDetailView: React.FC<OrderDetailViewProps> = ({ orderId, onNavigate }) => {
  const { token, isAdmin, isColaborador } = useAuth();
  const { showSuccess, showError } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Status Change Confirmation Modal
  const [statusToApply, setStatusToApply] = useState<OrderStatus | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Cancellation Modal
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchOrder = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setOrder(json.order);
      } else {
        showError('No se pudo encontrar el pedido.');
      }
    } catch (e) {
      console.error('Error fetching order detail:', e);
      showError('Error al cargar detalle del pedido.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId, token]);

  const handleUpdateStatus = async (newStatus: OrderStatus) => {
    if (!order) return;
    try {
      setIsUpdatingStatus(true);
      const res = await fetch(`/api/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nuevoEstado: newStatus }),
      });

      const json = await res.json();
      if (!res.ok) {
        showError(json.error || 'Error al actualizar estado.');
      } else {
        showSuccess(`Estado actualizado a "${newStatus}" correctamente.`);
        setOrder(json.order);
        setStatusToApply(null);
      }
    } catch (err: any) {
      showError(err.message || 'Error de comunicación.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    try {
      setIsCancelling(true);
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ motivo: cancelReason || 'Cancelado por usuario' }),
      });

      const json = await res.json();
      if (!res.ok) {
        showError(json.error || 'Error al cancelar el pedido.');
      } else {
        showSuccess('Pedido cancelado y existencias devueltas al inventario.');
        setOrder(json.order);
        setShowCancelModal(false);
        setCancelReason('');
      }
    } catch (err: any) {
      showError(err.message || 'Error de comunicación.');
    } finally {
      setIsCancelling(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading || !order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#8E315E] mb-3" />
        <p className="text-sm font-medium text-[#6D5C64]">Cargando información del pedido...</p>
      </div>
    );
  }

  const isDelivered = order.estado === 'Entregado';
  const isCancelled = order.estado === 'Cancelado';

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Top Nav & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <button
          id="btn-back-from-detail"
          onClick={() => onNavigate('orders')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6D5C64] hover:text-[#8E315E] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al listado</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            id="btn-print-order"
            onClick={handlePrint}
            className="px-3 py-1.5 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] text-xs font-bold text-[#3A2D33] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#8E315E]" />
            <span>Imprimir Recibo</span>
          </button>

          {!isDelivered && !isCancelled && (
            <button
              id="btn-edit-order-detail"
              onClick={() => onNavigate('edit-order', { orderId: order.id })}
              className="px-3 py-1.5 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] text-xs font-bold text-[#65733D] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Editar</span>
            </button>
          )}

          {!isDelivered && !isCancelled && (
            <button
              id="btn-open-cancel-order-modal"
              onClick={() => setShowCancelModal(true)}
              className="px-3 py-1.5 rounded-lg border border-[#9B2C2C]/30 hover:bg-[#9B2C2C]/10 text-xs font-bold text-[#9B2C2C] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Cancelar Pedido</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Order Card */}
      <div
        id="printable-order-ticket"
        className="bg-white rounded-xl border border-[#FBDAE3] p-4 sm:p-6 shadow-xs space-y-4"
      >
        {/* Ticket Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#FBDAE3] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FBDAE3] text-[#8E315E] flex items-center justify-center font-extrabold text-base">
              <Flower2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black font-mono text-[#8E315E]">
                  {order.codigo}
                </h1>
                <StatusBadge status={order.estado} />
              </div>
              <p className="text-[11px] text-[#6D5C64] mt-0.5">
                Registrado el {new Date(order.created_at).toLocaleDateString()} por {order.creado_por_nombre}
              </p>
            </div>
          </div>

          {/* Workflow Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap print:hidden">
            {order.estado === 'Pendiente' && (
              <button
                id="btn-transition-prep"
                onClick={() => setStatusToApply('En Preparación')}
                className="px-3 py-1.5 rounded-lg bg-[#FBDAE3] hover:bg-[#FAB2D7] text-[#8E315E] text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Comenzar Preparación</span>
              </button>
            )}

            {order.estado === 'En Preparación' && (
              <button
                id="btn-transition-ready"
                onClick={() => setStatusToApply('Listo para Entrega')}
                className="px-3 py-1.5 rounded-lg bg-[#65733D] hover:bg-[#525e31] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Marcar Listo para Entrega</span>
              </button>
            )}

            {order.estado === 'Listo para Entrega' && (
              <button
                id="btn-transition-delivered"
                onClick={() => setStatusToApply('Entregado')}
                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirmar Entrega</span>
              </button>
            )}
          </div>
        </div>

        {/* Customer & Delivery Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Client Details */}
          <div className="bg-[#FFF7FA]/50 p-3 rounded-lg border border-[#FBDAE3] space-y-1.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8E315E] flex items-center gap-1.5">
              <User className="w-3 h-3" />
              <span>Datos del Cliente</span>
            </h3>
            <div className="text-xs font-bold text-[#3A2D33]">{order.cliente_nombre}</div>
            <div className="text-[11px] text-[#6D5C64] flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-[#6D5C64]" />
              <span>{order.cliente_telefono}</span>
            </div>
            {order.cliente_email && (
              <div className="text-[11px] text-[#6D5C64] flex items-center gap-1.5">
                <Mail className="w-3 h-3 text-[#6D5C64]" />
                <span>{order.cliente_email}</span>
              </div>
            )}
          </div>

          {/* Delivery Details */}
          <div className="bg-[#FFF7FA]/50 p-3 rounded-lg border border-[#FBDAE3] space-y-1.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8E315E] flex items-center gap-1.5">
              <Calendar className="w-3 h-3" />
              <span>Programación de Entrega</span>
            </h3>
            <div className="text-xs text-[#3A2D33] font-semibold flex items-center gap-2">
              <span>📅 {order.fecha_entrega}</span>
              <span>⏰ {order.hora_entrega}</span>
            </div>
            <div className="text-[11px] text-[#6D5C64] flex items-center gap-2">
              <span className="font-semibold text-[#3A2D33]">Modalidad:</span>
              <span>{order.tipo_entrega}</span>
            </div>
            {order.direccion_entrega && (
              <div className="text-[11px] text-[#6D5C64] flex items-start gap-1 pt-0.5">
                <MapPin className="w-3 h-3 text-[#8E315E] shrink-0 mt-0.5" />
                <span>{order.direccion_entrega}</span>
              </div>
            )}
          </div>
        </div>

        {/* Dedication Card & Workshop Notes */}
        {(order.dedicatoria || order.notas) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {order.dedicatoria && (
              <div className="bg-amber-50/70 p-3 rounded-lg border border-amber-200 space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-900 uppercase">
                  <Heart className="w-3 h-3 text-amber-700" />
                  <span>Mensaje / Dedicatoria</span>
                </div>
                <p className="text-xs text-amber-950 italic whitespace-pre-wrap leading-relaxed">
                  "{order.dedicatoria}"
                </p>
              </div>
            )}

            {order.notas && (
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-700 uppercase">
                  <MessageSquare className="w-3 h-3 text-gray-600" />
                  <span>Notas de Taller</span>
                </div>
                <p className="text-xs text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {order.notas}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Components Breakdown Table */}
        <div className="space-y-2">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8E315E]">
            Composición del Arreglo Floral
          </h3>

          <div className="border border-[#FBDAE3] rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF7FA] border-b border-[#FBDAE3] text-[#6D5C64] font-bold text-[10px] uppercase">
                <tr>
                  <th className="py-2 px-3">Componente Floral</th>
                  <th className="py-2 px-3 text-center">Cantidad</th>
                  <th className="py-2 px-3 text-right">Precio Unitario</th>
                  <th className="py-2 px-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FBDAE3]/40">
                {(order.detalles || []).map((det, i) => (
                  <tr key={i} className="hover:bg-[#FFF7FA]/50">
                    <td className="py-2 px-3 font-bold text-[#3A2D33]">
                      {det.componente_nombre}
                    </td>
                    <td className="py-2 px-3 text-center font-semibold">
                      {det.cantidad}
                    </td>
                    <td className="py-2 px-3 text-right text-[#6D5C64]">
                      ${det.precio_unitario.toFixed(2)}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-[#8E315E]">
                      ${det.subtotal.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="bg-[#FFF7FA] p-3.5 rounded-lg border border-[#FBDAE3] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="text-xs text-[#6D5C64] space-y-0.5">
            <div>
              <span className="font-bold text-[#3A2D33]">Método de Pago:</span> {order.metodo_pago}
            </div>
            {order.cancelado_en && (
              <div className="text-[#9B2C2C] font-semibold text-[11px]">
                Cancelado el {new Date(order.cancelado_en).toLocaleString()} (Motivo: {order.motivo_cancelacion})
              </div>
            )}
            {order.entregado_en && (
              <div className="text-[#65733D] font-semibold text-[11px]">
                Entregado el {new Date(order.entregado_en).toLocaleString()}
              </div>
            )}
          </div>

          <div className="w-full sm:w-56 space-y-1 text-right border-t sm:border-t-0 pt-2 sm:pt-0">
            <div className="flex justify-between text-xs text-[#6D5C64]">
              <span>Total Pedido:</span>
              <span className="font-bold text-xs text-[#3A2D33]">${order.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#6D5C64]">
              <span>Anticipo Pagado:</span>
              <span className="font-semibold text-xs text-[#65733D]">${order.anticipo.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs pt-1.5 border-t border-[#FBDAE3]">
              <span className="font-bold text-[#3A2D33]">Saldo Pendiente:</span>
              <span
                className={`font-extrabold text-sm ${
                  order.saldo > 0 ? 'text-[#9B2C2C]' : 'text-[#65733D]'
                }`}
              >
                ${order.saldo.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Status Transition */}
      <ConfirmModal
        isOpen={!!statusToApply}
        title={`Cambiar Estado a "${statusToApply}"`}
        description={`¿Confirma que desea actualizar el estado del pedido ${order.codigo} a "${statusToApply}"?`}
        confirmText="Confirmar Cambio"
        variant="primary"
        isLoading={isUpdatingStatus}
        onConfirm={() => statusToApply && handleUpdateStatus(statusToApply)}
        onClose={() => setStatusToApply(null)}
      />

      {/* Cancellation Modal */}
      <ConfirmModal
        isOpen={showCancelModal}
        title={`Cancelar Pedido ${order.codigo}`}
        description="Esta acción cancelará el pedido y devolverá inmediatamente las cantidades de flores e insumos al stock disponible."
        confirmText="Sí, Cancelar y Devolver Stock"
        variant="danger"
        isLoading={isCancelling}
        showReasonInput={true}
        reasonLabel="Motivo de cancelación"
        reasonPlaceholder="Ej: Cliente reprogramó evento..."
        reasonValue={cancelReason}
        onReasonChange={setCancelReason}
        onConfirm={handleCancelOrder}
        onClose={() => setShowCancelModal(false)}
      />
    </div>
  );
};
