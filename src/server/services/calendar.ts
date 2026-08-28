import { getDatabase, saveDatabase } from '../db.ts';
import { CalendarDeliveryEvent, Order } from '../types.ts';

export class GoogleCalendarService {
  /**
   * Automatically creates or updates an event in the Delivery Calendar when an order is created or edited.
   */
  static syncOrderEvent(order: Order): CalendarDeliveryEvent {
    const db = getDatabase();
    let event = db.calendar_events.find(e => e.pedido_id === order.id);
    const nowStr = new Date().toISOString();

    if (!event) {
      event = {
        id: `cal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        pedido_id: order.id,
        codigo_pedido: order.codigo,
        cliente_nombre: order.cliente_nombre,
        fecha_entrega: order.fecha_entrega,
        hora_entrega: order.hora_entrega,
        tipo_entrega: order.tipo_entrega,
        direccion_entrega: order.direccion_entrega,
        estado_pedido: order.estado,
        total: order.total,
        saldo: order.saldo,
        google_calendar_event_id: `gcal_auto_${order.codigo.toLowerCase()}`,
        sincronizado_at: nowStr,
      };
      db.calendar_events.push(event);
    } else {
      event.cliente_nombre = order.cliente_nombre;
      event.fecha_entrega = order.fecha_entrega;
      event.hora_entrega = order.hora_entrega;
      event.tipo_entrega = order.tipo_entrega;
      event.direccion_entrega = order.direccion_entrega;
      event.estado_pedido = order.estado;
      event.total = order.total;
      event.saldo = order.saldo;
      event.sincronizado_at = nowStr;
    }

    saveDatabase();
    return event;
  }

  static getEvents(filterDate?: string): CalendarDeliveryEvent[] {
    const db = getDatabase();
    if (filterDate) {
      return db.calendar_events.filter(e => e.fecha_entrega === filterDate);
    }
    return [...db.calendar_events].sort((a, b) => {
      const dateTimeA = `${a.fecha_entrega} ${a.hora_entrega}`;
      const dateTimeB = `${b.fecha_entrega} ${b.hora_entrega}`;
      return dateTimeA.localeCompare(dateTimeB);
    });
  }
}
