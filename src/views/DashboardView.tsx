import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { StockBadge } from '../components/StockBadge.tsx';
import {
  ShoppingBag,
  Clock,
  Wrench,
  CheckCircle2,
  PackageCheck,
  DollarSign,
  AlertTriangle,
  PlusCircle,
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { ComponentItem, Order } from '../types.ts';

interface DashboardProps {
  onNavigate: (view: string, params?: any) => void;
}

export const DashboardView: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { token, user } = useAuth();
  const [data, setData] = useState<{
    metrics: {
      totalOrders: number;
      pendientes: number;
      enPreparacion: number;
      listos: number;
      entregados: number;
      cancelados: number;
      totalIngresos: number;
      saldoPorCobrar: number;
      criticalStockCount: number;
    };
    lowStockComponents: ComponentItem[];
    upcomingDeliveries: Order[];
  } | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/reports/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error('Error loading dashboard data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  if (isLoading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#8E315E] mb-3" />
        <p className="text-sm font-medium text-[#6D5C64]">Cargando panel principal...</p>
      </div>
    );
  }

  const { metrics, lowStockComponents, upcomingDeliveries } = data;

  return (
    <div className="space-y-4">
      {/* Welcome Banner & Quick Action */}
      <div className="bg-gradient-to-r from-[#8E315E] to-[#7A294F] rounded-xl p-4 sm:p-5 text-white shadow-md shadow-[#8E315E]/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15 text-white backdrop-blur-xs mb-1">
            <span>Floristería & Taller Floral</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold font-display tracking-tight">
            Hola, {user?.nombre}
          </h1>
          <p className="text-xs text-white/80 mt-0.5 max-w-xl">
            Control en tiempo real de pedidos florales, inventario de componentes y entregas programadas.
          </p>
        </div>

        <button
          id="btn-dash-new-order"
          onClick={() => onNavigate('new-order')}
          className="bg-white hover:bg-[#FFF7FA] text-[#8E315E] font-bold px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5 text-xs transition-all shrink-0 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Crear Nuevo Pedido</span>
        </button>
      </div>

      {/* Critical Stock Alert Banner */}
      {lowStockComponents.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 sm:p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-xs">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-amber-100 text-amber-800 shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-amber-900">
                Alerta de Existencias ({lowStockComponents.length} componente{lowStockComponents.length > 1 ? 's' : ''} en nivel crítico)
              </h3>
              <p className="text-[11px] text-amber-700 mt-0.5">
                {lowStockComponents.map(c => `${c.nombre} (${c.stock_disponible} ${c.unidad_medida})`).join(' • ')}
              </p>
            </div>
          </div>
          <button
            id="btn-dash-view-inventory"
            onClick={() => onNavigate('components')}
            className="text-xs font-bold text-amber-900 bg-amber-200/70 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            Revisar Inventario
          </button>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Orders */}
        <div className="bg-white rounded-xl p-3 sm:p-3.5 border border-[#FBDAE3] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6D5C64]">Total Pedidos</span>
            <div className="w-7 h-7 rounded-lg bg-[#FBDAE3] text-[#8E315E] flex items-center justify-center">
              <ShoppingBag className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#3A2D33] font-display mt-1">
            {metrics.totalOrders}
          </div>
          <div className="text-[11px] text-[#6D5C64] mt-0.5">Registrados activos</div>
        </div>

        {/* Pending & In Prep */}
        <div className="bg-white rounded-xl p-3 sm:p-3.5 border border-[#FBDAE3] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6D5C64]">En Taller</span>
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <Wrench className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#3A2D33] font-display mt-1">
            {metrics.pendientes + metrics.enPreparacion}
          </div>
          <div className="text-[11px] text-[#6D5C64] mt-0.5">
            {metrics.pendientes} pendientes, {metrics.enPreparacion} en preparación
          </div>
        </div>

        {/* Ready & Delivered */}
        <div className="bg-white rounded-xl p-3 sm:p-3.5 border border-[#FBDAE3] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6D5C64]">Listos / Entregados</span>
            <div className="w-7 h-7 rounded-lg bg-[#65733D]/15 text-[#65733D] flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#3A2D33] font-display mt-1">
            {metrics.listos + metrics.entregados}
          </div>
          <div className="text-[11px] text-[#6D5C64] mt-0.5">
            {metrics.listos} listos, {metrics.entregados} entregados
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-white rounded-xl p-3 sm:p-3.5 border border-[#FBDAE3] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6D5C64]">Total Ingresos</span>
            <div className="w-7 h-7 rounded-lg bg-[#65733D]/15 text-[#65733D] flex items-center justify-center">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-[#8E315E] font-display mt-1">
            ${metrics.totalIngresos.toFixed(2)}
          </div>
          <div className="text-[11px] text-[#6D5C64] mt-0.5">
            Saldo pendiente: <span className="font-bold text-[#9B2C2C]">${metrics.saldoPorCobrar.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Main Content Split: Upcoming Deliveries & Stock Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Upcoming Deliveries (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#FBDAE3] p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#8E315E]" />
                <h2 className="text-sm font-bold text-[#3A2D33] font-display">
                  Próximas Entregas Programadas
                </h2>
              </div>
              <button
                id="btn-dash-view-calendar"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-bold text-[#8E315E] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Ver Agenda</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {upcomingDeliveries.length === 0 ? (
              <div className="text-center py-6 text-xs text-[#6D5C64]">
                No hay entregas pendientes programadas próximamente.
              </div>
            ) : (
              <div className="divide-y divide-[#FBDAE3]/50">
                {upcomingDeliveries.map(order => (
                  <div
                    key={order.id}
                    onClick={() => onNavigate('order-detail', { orderId: order.id })}
                    className="py-2.5 flex items-center justify-between gap-3 hover:bg-[#FFF7FA] px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono font-bold text-[11px] text-[#8E315E] bg-[#FBDAE3]/40 px-1.5 py-0.5 rounded">
                          {order.codigo}
                        </span>
                        <span className="font-bold text-xs text-[#3A2D33] truncate">
                          {order.cliente_nombre}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#6D5C64] flex items-center gap-2 flex-wrap">
                        <span>📅 {order.fecha_entrega} {order.hora_entrega}</span>
                        <span>•</span>
                        <span>{order.tipo_entrega}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        <div className="text-xs font-bold text-[#3A2D33]">${order.total.toFixed(2)}</div>
                        {order.saldo > 0 ? (
                          <div className="text-[10px] text-[#9B2C2C] font-semibold">
                            Saldo: ${order.saldo.toFixed(2)}
                          </div>
                        ) : (
                          <div className="text-[10px] text-[#65733D] font-semibold">Pagado</div>
                        )}
                      </div>
                      <StatusBadge status={order.estado} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#FBDAE3]/50 mt-2 flex items-center justify-between">
            <button
              id="btn-dash-all-orders"
              onClick={() => onNavigate('orders')}
              className="text-xs font-bold text-[#8E315E] hover:text-[#7A294F] flex items-center gap-1 cursor-pointer"
            >
              <span>Ver todos los pedidos</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Quick Inventory Summary (1 col) */}
        <div className="bg-white rounded-xl border border-[#FBDAE3] p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#8E315E]" />
                <h2 className="text-sm font-bold text-[#3A2D33] font-display">
                  Disponibilidad de Flores
                </h2>
              </div>
            </div>

            <div className="space-y-2">
              {lowStockComponents.slice(0, 5).map(comp => (
                <div
                  key={comp.id}
                  className="p-2 rounded-lg border border-[#FBDAE3] bg-[#FFF7FA]/50 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#3A2D33] truncate">{comp.nombre}</div>
                    <div className="text-[10px] text-[#6D5C64]">{comp.categoria}</div>
                  </div>
                  <StockBadge stock={comp.stock_disponible} minStock={comp.stock_minimo} unit={comp.unidad_medida} />
                </div>
              ))}

              {lowStockComponents.length === 0 && (
                <div className="text-center py-6 text-xs text-[#65733D] font-medium">
                  🌿 Todas las existencias se encuentran en niveles óptimos.
                </div>
              )}
            </div>
          </div>

          <button
            id="btn-dash-manage-components"
            onClick={() => onNavigate('components')}
            className="w-full mt-3 py-2 px-3 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] text-xs font-bold text-[#8E315E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Gestionar Inventario</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
