import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import {
  CalendarDays,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  CheckCircle2,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { CalendarDeliveryEvent } from '../types.ts';

interface CalendarViewProps {
  onNavigate: (view: string, params?: any) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onNavigate }) => {
  const { token } = useAuth();
  const [events, setEvents] = useState<CalendarDeliveryEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/calendar/events', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setEvents(json.events || []);
      }
    } catch (e) {
      console.error('Error fetching calendar events:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [token]);

  // Group events by date
  const eventsByDate = events.reduce((acc, ev) => {
    acc[ev.fecha_entrega] = acc[ev.fecha_entrega] || [];
    acc[ev.fecha_entrega].push(ev);
    return acc;
  }, {} as Record<string, CalendarDeliveryEvent[]>);

  const selectedDayEvents = events.filter(e => e.fecha_entrega === selectedDate);

  const shiftDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const setToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <div className="space-y-4">
      {/* Header & Sync Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#8E315E]" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#3A2D33] font-display">
              Agenda de Entregas
            </h1>
          </div>
          <p className="text-xs text-[#6D5C64] mt-0.5">
            Cronograma logístico de pedidos florales sincronizado con Google Calendar
          </p>
        </div>

        {/* Sync Indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#65733D]/30 text-[#65733D] text-[11px] font-semibold shadow-xs">
          <Sparkles className="w-3 h-3" />
          <span>Sincronización activa con Google Calendar</span>
        </div>
      </div>

      {/* Date Navigation Bar */}
      <div className="bg-white rounded-xl border border-[#FBDAE3] p-3 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          <button
            id="btn-calendar-prev"
            onClick={() => shiftDate(-1)}
            className="p-1.5 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#3A2D33] cursor-pointer"
            aria-label="Día anterior"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            id="btn-calendar-today"
            onClick={setToday}
            className="px-2.5 py-1 rounded-lg bg-[#FBDAE3]/50 hover:bg-[#FBDAE3] text-xs font-bold text-[#8E315E] cursor-pointer"
          >
            Hoy
          </button>
          <button
            id="btn-calendar-next"
            onClick={() => shiftDate(1)}
            className="p-1.5 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#3A2D33] cursor-pointer"
            aria-label="Día siguiente"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <span className="text-xs sm:text-sm font-bold text-[#3A2D33] ml-1.5">
            📅 {new Date(selectedDate + 'T00:00:00').toLocaleDateString(undefined, {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-[#6D5C64]">Ir a fecha:</span>
          <input
            id="input-calendar-picker"
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="text-xs px-2.5 py-1 rounded-lg border border-[#FBDAE3] outline-none bg-[#FFF7FA]/50 text-[#3A2D33] font-medium"
          />
        </div>
      </div>

      {/* Daily Timeline */}
      <div className="bg-white rounded-xl border border-[#FBDAE3] p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-[#FBDAE3]/50 pb-2.5">
          <h2 className="text-sm font-bold text-[#3A2D33] font-display">
            Entregas programadas para el día ({selectedDayEvents.length})
          </h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-[#8E315E] mb-2" />
            <p className="text-xs text-[#6D5C64]">Cargando cronograma...</p>
          </div>
        ) : selectedDayEvents.length === 0 ? (
          <div className="text-center py-10 px-4">
            <CalendarIcon className="w-8 h-8 text-[#FBDAE3] mx-auto mb-2" />
            <h3 className="text-xs font-bold text-[#3A2D33]">Sin entregas programadas</h3>
            <p className="text-[11px] text-[#6D5C64] mt-0.5">
              No hay pedidos asignados para entrega en esta fecha.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {selectedDayEvents.map(event => (
              <div
                key={event.id}
                onClick={() => onNavigate('order-detail', { orderId: event.pedido_id })}
                className="p-3 rounded-lg border border-[#FBDAE3] bg-[#FFF7FA]/40 hover:bg-[#FFF7FA] transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-10 h-10 rounded-lg bg-[#FBDAE3] text-[#8E315E] flex flex-col items-center justify-center font-bold shrink-0">
                    <Clock className="w-3.5 h-3.5 mb-0.5" />
                    <span className="text-[9px]">{event.hora_entrega}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-[11px] text-[#8E315E]">
                        {event.codigo_pedido}
                      </span>
                      <span className="font-bold text-xs text-[#3A2D33]">
                        {event.cliente_nombre}
                      </span>
                      <StatusBadge status={event.estado_pedido} />
                    </div>

                    <div className="text-[11px] text-[#6D5C64] mt-0.5 space-y-0.5">
                      <div>Modalidad: <span className="font-medium text-[#3A2D33]">{event.tipo_entrega}</span></div>
                      {event.direccion_entrega && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5 text-[#8E315E]" />
                          <span>{event.direccion_entrega}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-2 sm:pt-0">
                  <div className="text-right">
                    <div className="text-xs font-bold text-[#3A2D33]">${event.total.toFixed(2)}</div>
                    {event.saldo > 0 ? (
                      <div className="text-[10px] text-[#9B2C2C] font-semibold">
                        Saldo: ${event.saldo.toFixed(2)}
                      </div>
                    ) : (
                      <div className="text-[10px] text-[#65733D] font-semibold">Pagado</div>
                    )}
                  </div>

                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onNavigate('order-detail', { orderId: event.pedido_id });
                    }}
                    className="text-xs font-bold text-[#8E315E] bg-white border border-[#FBDAE3] hover:bg-[#FBDAE3]/50 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                  >
                    Ver Pedido
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
