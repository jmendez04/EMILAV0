export type UserRole = 'Administrador' | 'Colaborador';
export type UserStatus = 'Activo' | 'Inactivo';

export interface User {
  id: string;
  nombre: string;
  email: string;
  password_hash: string;
  rol: UserRole;
  estado: UserStatus;
  telefono?: string;
  created_at: string;
  updated_at: string;
}

export type OrderStatus = 'Pendiente' | 'En Preparación' | 'Listo para Entrega' | 'Entregado' | 'Cancelado';
export type DeliveryType = 'Recojo en tienda' | 'Envío a domicilio';
export type PaymentMethod = 'Efectivo' | 'Transferencia Bancaria' | 'Tarjeta';

export interface Client {
  id: string;
  nombre: string;
  telefono: string;
  email?: string;
  direccion?: string;
  notas?: string;
  created_at: string;
  updated_at: string;
}

export interface ComponentItem {
  id: string;
  nombre: string;
  categoria: string;
  descripcion: string;
  precio: number;
  stock_disponible: number;
  stock_minimo: number;
  unidad_medida: string;
  estado: 'Activo' | 'Inactivo';
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  pedido_id: string;
  componente_id: string;
  componente_nombre: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  created_at: string;
}

export interface Order {
  id: string;
  codigo: string; // e.g. "PED-1001"
  cliente_id: string;
  cliente_nombre: string;
  cliente_telefono: string;
  cliente_email?: string;
  fecha_pedido: string; // YYYY-MM-DD
  fecha_entrega: string; // YYYY-MM-DD
  hora_entrega: string; // HH:MM
  estado: OrderStatus;
  tipo_entrega: DeliveryType;
  direccion_entrega?: string;
  dedicatoria?: string;
  notas?: string;
  subtotal: number;
  total: number;
  anticipo: number;
  saldo: number;
  metodo_pago: PaymentMethod;
  creado_por: string;
  creado_por_nombre: string;
  motivo_cancelacion?: string;
  cancelado_en?: string;
  entregado_en?: string;
  eliminado_logico: boolean;
  created_at: string;
  updated_at: string;
  detalles?: OrderItem[];
}

export type StockMovementType =
  | 'DESCUENTO_PEDIDO'
  | 'DEVOLUCION_CANCELACION'
  | 'AJUSTE_DIFERENCIA_PEDIDO'
  | 'AJUSTE_MANUAL';

export interface StockMovement {
  id: string;
  componente_id: string;
  componente_nombre: string;
  tipo_movimiento: StockMovementType;
  cantidad_anterior: number;
  cantidad_cambio: number; // + or -
  cantidad_nueva: number;
  referencia_id: string; // e.g. "PED-1001" or reason
  motivo: string;
  usuario_id: string;
  usuario_nombre: string;
  created_at: string;
}

export interface CalendarDeliveryEvent {
  id: string;
  pedido_id: string;
  codigo_pedido: string;
  cliente_nombre: string;
  fecha_entrega: string;
  hora_entrega: string;
  tipo_entrega: DeliveryType;
  direccion_entrega?: string;
  estado_pedido: OrderStatus;
  total: number;
  saldo: number;
  google_calendar_event_id?: string;
  sincronizado_at: string;
}

export interface TelegramNotification {
  id: string;
  tipo_evento: 'PEDIDO_CREADO' | 'PEDIDO_PROXIMO' | 'PEDIDO_ATRASADO' | 'STOCK_CRITICO';
  mensaje: string;
  pedido_codigo?: string;
  fecha_envio: string;
  estado: 'Enviado' | 'Simulado';
}

export interface DriveBackup {
  id: string;
  fecha: string;
  archivo_nombre: string;
  total_registros: number;
  tamano_kb: number;
  checksum: string;
  estado: 'Completado';
}
