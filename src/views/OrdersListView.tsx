import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { Pagination } from '../components/Pagination.tsx';
import { ConfirmModal } from '../components/ConfirmModal.tsx';
import {
  ShoppingBag,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Calendar,
  XCircle,
  Loader2,
  ArrowUpDown,
  RefreshCw,
  Phone,
} from 'lucide-react';
import { Order, OrderStatus } from '../types.ts';

interface OrdersListViewProps {
  onNavigate: (view: string, params?: any) => void;
}

export const OrdersListView: React.FC<OrdersListViewProps> = ({ onNavigate }) => {
  const { token, isAdmin, isColaborador } = useAuth();
  const { showSuccess, showError } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('fecha_entrega');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const [isLoading, setIsLoading] = useState(true);

  // Cancellation Modal State
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        search,
        status: statusFilter,
        startDate,
        endDate,
        sortBy,
        sortOrder,
      });

      const res = await fetch(`/api/orders?${queryParams.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const json = await res.json();
        setOrders(json.orders);
        setTotal(json.pagination.total);
        setTotalPages(json.pagination.totalPages);
      }
    } catch (e) {
      console.error('Error fetching orders:', e);
      showError('No se pudieron cargar los pedidos.');
    } finally {
      setIsLoading(false);
    }
  }, [token, page, limit, search, statusFilter, startDate, endDate, sortBy, sortOrder]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async () => {
    if (!orderToCancel) return;
    try {
      setIsCancelling(true);
      const res = await fetch(`/api/orders/${orderToCancel.id}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ motivo: cancelReason || 'Cancelado por usuario' }),
      });

      const data = await res.json();
      if (!res.ok) {
        showError(data.error || 'Error al cancelar pedido.');
      } else {
        showSuccess('Pedido cancelado correctamente y existencias restauradas.');
        setOrderToCancel(null);
        setCancelReason('');
        fetchOrders();
      }
    } catch (e: any) {
      showError(e.message || 'Error de conexión.');
    } finally {
      setIsCancelling(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Header with Title and Create Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#8E315E]" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#3A2D33] font-display">
              Gestión de Pedidos
            </h1>
          </div>
          <p className="text-xs text-[#6D5C64] mt-0.5">
            Registro, seguimiento y trazabilidad de pedidos y arreglos florales
          </p>
        </div>

        <button
          id="btn-orders-create"
          onClick={() => onNavigate('new-order')}
          className="bg-[#8E315E] hover:bg-[#7A294F] text-white font-semibold py-2 px-3.5 rounded-lg shadow-xs flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nuevo Pedido</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-[#FBDAE3] p-3 shadow-xs space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6D5C64] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="input-orders-search"
              type="text"
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar PED-XXXX, cliente..."
              className="w-full text-xs pl-8 pr-2.5 py-1.5 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] focus:ring-1 focus:ring-[#8E315E] outline-none transition-all placeholder:text-[#6D5C64]/50 bg-[#FFF7FA]/40"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              id="select-orders-status"
              value={statusFilter}
              onChange={e => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/40 text-[#3A2D33] font-medium"
            >
              <option value="">Todos los estados</option>
              <option value="Pendiente">Pendiente</option>
              <option value="En Preparación">En Preparación</option>
              <option value="Listo para Entrega">Listo para Entrega</option>
              <option value="Entregado">Entregado</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>

          {/* Date from */}
          <div className="flex items-center gap-1 bg-[#FFF7FA]/40 border border-[#FBDAE3] rounded-lg px-2.5 py-1">
            <span className="text-[10px] font-bold text-[#6D5C64] uppercase">Desde:</span>
            <input
              id="input-orders-start-date"
              type="date"
              value={startDate}
              onChange={e => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs bg-transparent outline-none text-[#3A2D33]"
            />
          </div>

          {/* Date to */}
          <div className="flex items-center gap-1 bg-[#FFF7FA]/40 border border-[#FBDAE3] rounded-lg px-2.5 py-1">
            <span className="text-[10px] font-bold text-[#6D5C64] uppercase">Hasta:</span>
            <input
              id="input-orders-end-date"
              type="date"
              value={endDate}
              onChange={e => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs bg-transparent outline-none text-[#3A2D33]"
            />
          </div>
        </div>

        {(search || statusFilter || startDate || endDate) && (
          <div className="flex items-center justify-between pt-1.5 border-t border-[#FBDAE3]/40 text-xs">
            <span className="text-[11px] text-[#6D5C64]">Filtros activos aplicados</span>
            <button
              id="btn-orders-clear-filters"
              onClick={clearFilters}
              className="text-[11px] text-[#8E315E] font-bold hover:underline cursor-pointer"
            >
              Limpiar todos los filtros
            </button>
          </div>
        )}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-[#FBDAE3] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#8E315E] mb-2" />
            <p className="text-xs text-[#6D5C64]">Cargando pedidos...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 px-4">
            <ShoppingBag className="w-10 h-10 text-[#FBDAE3] mx-auto mb-2" />
            <h3 className="text-sm font-bold text-[#3A2D33]">No se encontraron pedidos</h3>
            <p className="text-xs text-[#6D5C64] mt-0.5 max-w-sm mx-auto">
              No hay pedidos que coincidan con los criterios de búsqueda o aún no se han registrado pedidos.
            </p>
            <button
              onClick={() => onNavigate('new-order')}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8E315E] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar primer pedido</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF7FA] border-b border-[#FBDAE3] text-[#6D5C64] font-bold text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Código</th>
                  <th className="py-2.5 px-3">Cliente</th>
                  <th className="py-2.5 px-3">Entrega</th>
                  <th className="py-2.5 px-3">Tipo</th>
                  <th className="py-2.5 px-3">Total</th>
                  <th className="py-2.5 px-3">Saldo</th>
                  <th className="py-2.5 px-3">Estado</th>
                  <th className="py-2.5 px-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FBDAE3]/40 text-[#3A2D33]">
                {orders.map(order => {
                  const isDelivered = order.estado === 'Entregado';
                  const isCancelled = order.estado === 'Cancelado';

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#FFF7FA]/80 transition-colors cursor-pointer"
                      onClick={() => onNavigate('order-detail', { orderId: order.id })}
                    >
                      {/* Código */}
                      <td className="py-2 px-3 font-mono font-bold text-[#8E315E]">
                        {order.codigo}
                      </td>

                      {/* Cliente */}
                      <td className="py-2 px-3">
                        <div className="font-bold text-[#3A2D33] text-xs">{order.cliente_nombre}</div>
                        <div className="text-[10px] text-[#6D5C64] flex items-center gap-1">
                          <Phone className="w-2.5 h-2.5 text-[#6D5C64]" />
                          <span>{order.cliente_telefono}</span>
                        </div>
                      </td>

                      {/* Fecha y Hora de Entrega */}
                      <td className="py-2 px-3">
                        <div className="font-semibold text-xs">{order.fecha_entrega}</div>
                        <div className="text-[10px] text-[#6D5C64]">{order.hora_entrega}</div>
                      </td>

                      {/* Tipo de Entrega */}
                      <td className="py-2 px-3">
                        <span className="text-xs text-[#6D5C64]">{order.tipo_entrega}</span>
                      </td>

                      {/* Total */}
                      <td className="py-2 px-3 font-bold text-[#3A2D33]">
                        ${order.total.toFixed(2)}
                      </td>

                      {/* Saldo */}
                      <td className="py-2 px-3">
                        {order.saldo > 0 ? (
                          <span className="font-bold text-[#9B2C2C]">${order.saldo.toFixed(2)}</span>
                        ) : (
                          <span className="font-semibold text-[#65733D]">$0.00 (Pagado)</span>
                        )}
                      </td>

                      {/* Estado */}
                      <td className="py-2 px-3">
                        <StatusBadge status={order.estado} />
                      </td>

                      {/* Acciones */}
                      <td
                        className="py-2 px-3 text-right"
                        onClick={e => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1">
                          <button
                            id={`btn-view-order-${order.codigo}`}
                            onClick={() => onNavigate('order-detail', { orderId: order.id })}
                            title="Ver Detalle"
                            className="p-1 rounded-md border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#8E315E] transition-colors cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                          </button>

                          {!isDelivered && !isCancelled && (
                            <button
                              id={`btn-edit-order-${order.codigo}`}
                              onClick={() => onNavigate('edit-order', { orderId: order.id })}
                              title="Editar Pedido"
                              className="p-1 rounded-md border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#65733D] transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                          )}

                          {!isDelivered && !isCancelled && (
                            <button
                              id={`btn-cancel-order-${order.codigo}`}
                              onClick={() => {
                                setOrderToCancel(order);
                                setCancelReason('');
                              }}
                              title="Cancelar Pedido"
                              className="p-1 rounded-md border border-[#9B2C2C]/30 hover:bg-[#9B2C2C]/10 text-[#9B2C2C] transition-colors cursor-pointer"
                            >
                              <XCircle className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={total}
          itemsPerPage={limit}
          onPageChange={setPage}
        />
      </div>

      {/* Modal to Cancel Order */}
      <ConfirmModal
        isOpen={!!orderToCancel}
        title={`Cancelar Pedido ${orderToCancel?.codigo}`}
        description="Al cancelar este pedido, todas las cantidades de flores y componentes descontados serán RESTAURADAS automáticamente al inventario disponible."
        confirmText="Sí, Cancelar y Restaurar Stock"
        cancelText="Volver"
        variant="danger"
        isLoading={isCancelling}
        showReasonInput={true}
        reasonLabel="Motivo de la cancelación"
        reasonPlaceholder="Ej: Cliente canceló por cambio de evento..."
        reasonValue={cancelReason}
        onReasonChange={setCancelReason}
        onConfirm={handleCancelOrder}
        onClose={() => setOrderToCancel(null)}
      />
    </div>
  );
};
