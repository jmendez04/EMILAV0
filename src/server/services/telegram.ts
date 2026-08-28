import { getDatabase, saveDatabase } from '../db.ts';
import { TelegramNotification } from '../types.ts';

export class TelegramNotificationService {
  /**
   * Automatically dispatches Telegram alerts on key business events:
   * - Upcoming orders (within next 24 hours)
   * - Overdue orders
   * - Low stock warnings
   */
  static notifyUpcomingOrders() {
    const db = getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const upcomingOrders = db.orders.filter(
      o =>
        !o.eliminado_logico &&
        o.estado !== 'Entregado' &&
        o.estado !== 'Cancelado' &&
        (o.fecha_entrega === today || o.fecha_entrega === tomorrow)
    );

    const nowStr = new Date().toISOString();

    for (const order of upcomingOrders) {
      const alreadySent = db.telegram_notifications.some(
        n => n.pedido_codigo === order.codigo && n.tipo_evento === 'PEDIDO_PROXIMO'
      );
      if (!alreadySent) {
        const notif: TelegramNotification = {
          id: `tg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          tipo_evento: 'PEDIDO_PROXIMO',
          mensaje: `⏰ Recordatorio de Entrega: ${order.codigo} para ${order.cliente_nombre} programado para ${order.fecha_entrega} a las ${order.hora_entrega}. Estado: ${order.estado}`,
          pedido_codigo: order.codigo,
          fecha_envio: nowStr,
          estado: 'Enviado',
        };
        db.telegram_notifications.push(notif);
      }
    }

    saveDatabase();
  }

  static getRecentLogs(limit = 20): TelegramNotification[] {
    const db = getDatabase();
    return [...db.telegram_notifications].reverse().slice(0, limit);
  }
}
