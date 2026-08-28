import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  BarChart3,
  TrendingUp,
  Package,
  Truck,
  Store,
  DollarSign,
  Loader2,
  Calendar,
  Layers,
} from 'lucide-react';
import { StockMovement } from '../types.ts';

export const ReportsView: React.FC = () => {
  const { token } = useAuth();
  const [data, setData] = useState<{
    byDeliveryType: { tienda: number; domicilio: number };
    topComponents: { nombre: string; cantidad: number; total: number }[];
    recentMovements: StockMovement[];
  } | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/reports/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error('Error fetching analytics:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [token]);

  if (isLoading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#8E315E] mb-3" />
        <p className="text-sm font-medium text-[#6D5C64]">Generando métricas y reportes...</p>
      </div>
    );
  }

  const { byDeliveryType, topComponents, recentMovements } = data;
  const totalSales = (byDeliveryType.tienda || 0) + (byDeliveryType.domicilio || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-[#8E315E]" />
          <h1 className="text-2xl font-extrabold text-[#3A2D33] font-display">
            Reportes y Estadísticas
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-[#6D5C64] mt-0.5">
          Análisis de ventas, componentes más demandados y canales de entrega
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#FBDAE3] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6D5C64]">Ingresos Totales</span>
            <div className="w-8 h-8 rounded-xl bg-[#65733D]/15 text-[#65733D] flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#8E315E] font-display mt-2">
            ${totalSales.toFixed(2)}
          </div>
          <div className="text-xs text-[#6D5C64] mt-1">Pedidos confirmados activos</div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#FBDAE3] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6D5C64]">Ventas en Tienda</span>
            <div className="w-8 h-8 rounded-xl bg-[#FBDAE3] text-[#8E315E] flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#3A2D33] font-display mt-2">
            ${byDeliveryType.tienda.toFixed(2)}
          </div>
          <div className="text-xs text-[#6D5C64] mt-1">
            {totalSales > 0 ? ((byDeliveryType.tienda / totalSales) * 100).toFixed(0) : 0}% del volumen
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#FBDAE3] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6D5C64]">Ventas a Domicilio</span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#3A2D33] font-display mt-2">
            ${byDeliveryType.domicilio.toFixed(2)}
          </div>
          <div className="text-xs text-[#6D5C64] mt-1">
            {totalSales > 0 ? ((byDeliveryType.domicilio / totalSales) * 100).toFixed(0) : 0}% del volumen
          </div>
        </div>
      </div>

      {/* Top Floral Components & Movement Log Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Components */}
        <div className="bg-white rounded-2xl border border-[#FBDAE3] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#FBDAE3]/50 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#8E315E]" />
              <h2 className="text-base font-bold text-[#3A2D33] font-display">
                Flores y Elementos Más Vendidos
              </h2>
            </div>
          </div>

          <div className="space-y-3">
            {topComponents.map((comp, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-[#FBDAE3] bg-[#FFF7FA]/30 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[#FBDAE3] text-[#8E315E] font-bold text-xs flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </div>
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-[#3A2D33]">{comp.nombre}</div>
                    <div className="text-[11px] text-[#6D5C64]">{comp.cantidad} unidades utilizadas</div>
                  </div>
                </div>

                <div className="text-right font-bold text-xs sm:text-sm text-[#8E315E]">
                  ${comp.total.toFixed(2)}
                </div>
              </div>
            ))}

            {topComponents.length === 0 && (
              <div className="text-center py-8 text-xs text-[#6D5C64]">
                Aún no hay componentes registrados en pedidos.
              </div>
            )}
          </div>
        </div>

        {/* Recent Inventory Audits */}
        <div className="bg-white rounded-2xl border border-[#FBDAE3] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#FBDAE3]/50 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#65733D]" />
              <h2 className="text-base font-bold text-[#3A2D33] font-display">
                Últimos Movimientos de Stock
              </h2>
            </div>
          </div>

          <div className="space-y-2.5">
            {recentMovements.slice(0, 5).map(mov => (
              <div
                key={mov.id}
                className="p-2.5 rounded-xl border border-[#FBDAE3] bg-[#FFF7FA]/40 text-xs flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-[#3A2D33]">{mov.componente_nombre}</div>
                  <div className="text-[10px] text-[#6D5C64]">{mov.motivo}</div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`font-bold ${
                      mov.cantidad_cambio >= 0 ? 'text-[#65733D]' : 'text-[#9B2C2C]'
                    }`}
                  >
                    {mov.cantidad_cambio >= 0 ? `+${mov.cantidad_cambio}` : mov.cantidad_cambio}
                  </span>
                  <div className="text-[10px] text-[#6D5C64]">
                    {new Date(mov.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}

            {recentMovements.length === 0 && (
              <div className="text-center py-8 text-xs text-[#6D5C64]">
                No hay movimientos registrados recientemente.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
