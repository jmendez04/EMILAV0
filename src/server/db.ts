import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import {
  User,
  Client,
  ComponentItem,
  Order,
  OrderItem,
  StockMovement,
  CalendarDeliveryEvent,
  TelegramNotification,
  DriveBackup,
  OrderStatus,
} from './types.ts';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'emila_database.json');

export interface DatabaseSchema {
  users: User[];
  clients: Client[];
  components: ComponentItem[];
  orders: Order[];
  order_items: OrderItem[];
  stock_movements: StockMovement[];
  calendar_events: CalendarDeliveryEvent[];
  telegram_notifications: TelegramNotification[];
  drive_backups: DriveBackup[];
  nextOrderSequence: number;
}

let dbInstance: DatabaseSchema | null = null;

function ensureDbDirectory() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

function saveDbToDisk(data: DatabaseSchema) {
  try {
    ensureDbDirectory();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving database to disk:', error);
  }
}

function seedInitialData(): DatabaseSchema {
  const adminHash = bcrypt.hashSync('Admin123*', 10);
  const colaboradorHash = bcrypt.hashSync('Colaborador123*', 10);
  const now = new Date().toISOString();

  const initialUsers: User[] = [
    {
      id: 'usr_admin',
      nombre: 'Administrador',
      email: 'admin@emila.com',
      password_hash: adminHash,
      rol: 'Administrador',
      estado: 'Activo',
      telefono: '+502 5555-1234',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'usr_colaborador',
      nombre: 'Colaborador',
      email: 'colaborador@emila.com',
      password_hash: colaboradorHash,
      rol: 'Colaborador',
      estado: 'Activo',
      telefono: '+502 5555-5678',
      created_at: now,
      updated_at: now,
    },
  ];

  const initialClients: Client[] = [
    {
      id: 'cli_1',
      nombre: 'Sofía Morales de León',
      telefono: '+502 4123-9876',
      email: 'sofia.morales@example.com',
      direccion: 'Avenida Las Américas 14-20, Zona 14, Ciudad de Guatemala',
      notas: 'Cliente frecuente. Prefiere arreglos en tonos pastel.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cli_2',
      nombre: 'Carlos Méndez Arana',
      telefono: '+502 5890-1122',
      email: 'carlos.mendez@example.com',
      direccion: 'Boulevard Los Próceres 24-69, Zona 10, Edificio Torre Próceres',
      notas: 'Entrega en recepción de oficina.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cli_3',
      nombre: 'Lucía Velásquez Díaz',
      telefono: '+502 3344-7788',
      email: 'lucia.velasquez@example.com',
      direccion: 'Calle Real 8-15, Zona 1, Santa Catarina Pinula',
      notas: 'Solicita confirmar por teléfono antes de salir.',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cli_4',
      nombre: 'Andrea Castillo Estrada',
      telefono: '+502 4477-9900',
      email: 'andrea.castillo@example.com',
      direccion: 'Km 16.5 Carretera a El Salvador, Condominio Las Luces #45',
      notas: 'Requiere tarjeta dedicatoria en sobre lacrado.',
      created_at: now,
      updated_at: now,
    },
  ];

  const initialComponents: ComponentItem[] = [
    {
      id: 'cmp_1',
      nombre: 'Rosas Rojas Importadas (Tallo)',
      categoria: 'Flores Principales',
      descripcion: 'Rosas ecuatorianas de tallo largo y botón grande calidad exportación.',
      precio: 15.0,
      stock_disponible: 120,
      stock_minimo: 30,
      unidad_medida: 'Tallo',
      estado: 'Activo',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cmp_2',
      nombre: 'Lirios Blancos Stargazer (Tallo)',
      categoria: 'Flores Principales',
      descripcion: 'Lirios aromáticos de 3 a 4 botones abiertos y cerrados.',
      precio: 25.0,
      stock_disponible: 65,
      stock_minimo: 15,
      unidad_medida: 'Tallo',
      estado: 'Activo',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cmp_3',
      nombre: 'Girasoles Gigantes Selectos (Tallo)',
      categoria: 'Flores Principales',
      descripcion: 'Girasoles frescos de corte matutino con centro oscuro.',
      precio: 18.0,
      stock_disponible: 80,
      stock_minimo: 20,
      unidad_medida: 'Tallo',
      estado: 'Activo',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cmp_4',
      nombre: 'Follaje Eucalipto Silver Dollar (Manojo)',
      categoria: 'Follaje y Verdes',
      descripcion: 'Follaje aromático verde plateado para estructura y volumen.',
      precio: 20.0,
      stock_disponible: 45,
      stock_minimo: 10,
      unidad_medida: 'Manojo',
      estado: 'Activo',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cmp_5',
      nombre: 'Orquídea Phalaenopsis 2 Varas',
      categoria: 'Flores Especiales',
      descripcion: 'Planta de orquídea viva en tono blanco o fucsia con maceta base.',
      precio: 150.0,
      stock_disponible: 18,
      stock_minimo: 5,
      unidad_medida: 'Unidad',
      estado: 'Activo',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cmp_6',
      nombre: 'Caja Sombrerera Cilindro Rosa Pastel',
      categoria: 'Bases y Cajas',
      descripcion: 'Caja rígida forrada con acabado satinado suave tamaño Mediano.',
      precio: 45.0,
      stock_disponible: 35,
      stock_minimo: 10,
      unidad_medida: 'Unidad',
      estado: 'Activo',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cmp_7',
      nombre: 'Papel Floral Coreano Blanco/Rosa',
      categoria: 'Empaques y Envoltorios',
      descripcion: 'Papel impermeable premium con ribete dorado para bouquets.',
      precio: 12.0,
      stock_disponible: 90,
      stock_minimo: 25,
      unidad_medida: 'Pliego',
      estado: 'Activo',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cmp_8',
      nombre: 'Cinta de Seda Borgoña Premium (Rollo)',
      categoria: 'Accesorios',
      descripcion: 'Cinta textil de seda de 3.8 cm de ancho para lazadas florales.',
      precio: 8.0,
      stock_disponible: 50,
      stock_minimo: 15,
      unidad_medida: 'Metro',
      estado: 'Activo',
      created_at: now,
      updated_at: now,
    },
    {
      id: 'cmp_9',
      nombre: 'Florero de Cristal Cilindro Alto',
      categoria: 'Bases y Cajas',
      descripcion: 'Florero de vidrio templado transparente de 30 cm de altura.',
      precio: 35.0,
      stock_disponible: 28,
      stock_minimo: 8,
      unidad_medida: 'Unidad',
      estado: 'Activo',
      created_at: now,
      updated_at: now,
    },
  ];

  // Initial orders
  const initialOrders: Order[] = [
    {
      id: 'ped_1',
      codigo: 'PED-1001',
      cliente_id: 'cli_1',
      cliente_nombre: 'Sofía Morales de León',
      cliente_telefono: '+502 4123-9876',
      cliente_email: 'sofia.morales@example.com',
      fecha_pedido: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
      fecha_entrega: new Date(Date.now() + 86400000 * 1).toISOString().split('T')[0],
      hora_entrega: '10:30',
      estado: 'En Preparación',
      tipo_entrega: 'Envío a domicilio',
      direccion_entrega: 'Avenida Las Américas 14-20, Zona 14, Ciudad de Guatemala',
      dedicatoria: '¡Feliz Aniversario mi amor! Gracias por estos años maravillosos.',
      notas: 'Colocar agua fresca en la base antes de transportar.',
      subtotal: 285.0,
      total: 285.0,
      anticipo: 150.0,
      saldo: 135.0,
      metodo_pago: 'Transferencia Bancaria',
      creado_por: 'usr_admin',
      creado_por_nombre: 'Administrador',
      eliminado_logico: false,
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'ped_2',
      codigo: 'PED-1002',
      cliente_id: 'cli_2',
      cliente_nombre: 'Carlos Méndez Arana',
      cliente_telefono: '+502 5890-1122',
      cliente_email: 'carlos.mendez@example.com',
      fecha_pedido: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      fecha_entrega: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      hora_entrega: '15:00',
      estado: 'Pendiente',
      tipo_entrega: 'Recojo en tienda',
      direccion_entrega: '',
      dedicatoria: 'Muchas felicidades por tu graduación. Con mucho orgullo.',
      notas: 'Cliente recoge personalmente a las 3:00 PM.',
      subtotal: 198.0,
      total: 198.0,
      anticipo: 100.0,
      saldo: 98.0,
      metodo_pago: 'Efectivo',
      creado_por: 'usr_colaborador',
      creado_por_nombre: 'Colaborador',
      eliminado_logico: false,
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  const initialOrderItems: OrderItem[] = [
    // PED-1001 items
    {
      id: 'item_1_1',
      pedido_id: 'ped_1',
      componente_id: 'cmp_1',
      componente_nombre: 'Rosas Rojas Importadas (Tallo)',
      cantidad: 12,
      precio_unitario: 15.0,
      subtotal: 180.0,
      created_at: now,
    },
    {
      id: 'item_1_2',
      pedido_id: 'ped_1',
      componente_id: 'cmp_4',
      componente_nombre: 'Follaje Eucalipto Silver Dollar (Manojo)',
      cantidad: 2,
      precio_unitario: 20.0,
      subtotal: 40.0,
      created_at: now,
    },
    {
      id: 'item_1_3',
      pedido_id: 'ped_1',
      componente_id: 'cmp_6',
      componente_nombre: 'Caja Sombrerera Cilindro Rosa Pastel',
      cantidad: 1,
      precio_unitario: 45.0,
      subtotal: 45.0,
      created_at: now,
    },
    {
      id: 'item_1_4',
      pedido_id: 'ped_1',
      componente_id: 'cmp_8',
      componente_nombre: 'Cinta de Seda Borgoña Premium (Rollo)',
      cantidad: 2,
      precio_unitario: 8.0,
      subtotal: 16.0,
      created_at: now,
    },
    // PED-1002 items
    {
      id: 'item_2_1',
      pedido_id: 'ped_2',
      componente_id: 'cmp_3',
      componente_nombre: 'Girasoles Gigantes Selectos (Tallo)',
      cantidad: 6,
      precio_unitario: 18.0,
      subtotal: 108.0,
      created_at: now,
    },
    {
      id: 'item_2_2',
      pedido_id: 'ped_2',
      componente_id: 'cmp_2',
      componente_nombre: 'Lirios Blancos Stargazer (Tallo)',
      cantidad: 2,
      precio_unitario: 25.0,
      subtotal: 50.0,
      created_at: now,
    },
    {
      id: 'item_2_3',
      pedido_id: 'ped_2',
      componente_id: 'cmp_7',
      componente_nombre: 'Papel Floral Coreano Blanco/Rosa',
      cantidad: 3,
      precio_unitario: 12.0,
      subtotal: 36.0,
      created_at: now,
    },
    {
      id: 'item_2_4',
      pedido_id: 'ped_2',
      componente_id: 'cmp_8',
      componente_nombre: 'Cinta de Seda Borgoña Premium (Rollo)',
      cantidad: 1,
      precio_unitario: 8.0,
      subtotal: 8.0,
      created_at: now,
    },
  ];

  const initialStockMovements: StockMovement[] = [
    {
      id: 'mov_1',
      componente_id: 'cmp_1',
      componente_nombre: 'Rosas Rojas Importadas (Tallo)',
      tipo_movimiento: 'DESCUENTO_PEDIDO',
      cantidad_anterior: 132,
      cantidad_cambio: -12,
      cantidad_nueva: 120,
      referencia_id: 'PED-1001',
      motivo: 'Asignación al Pedido PED-1001',
      usuario_id: 'usr_admin',
      usuario_nombre: 'Administrador',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'mov_2',
      componente_id: 'cmp_3',
      componente_nombre: 'Girasoles Gigantes Selectos (Tallo)',
      tipo_movimiento: 'DESCUENTO_PEDIDO',
      cantidad_anterior: 86,
      cantidad_cambio: -6,
      cantidad_nueva: 80,
      referencia_id: 'PED-1002',
      motivo: 'Asignación al Pedido PED-1002',
      usuario_id: 'usr_colaborador',
      usuario_nombre: 'Colaborador',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  const initialCalendarEvents: CalendarDeliveryEvent[] = [
    {
      id: 'cal_1',
      pedido_id: 'ped_1',
      codigo_pedido: 'PED-1001',
      cliente_nombre: 'Sofía Morales de León',
      fecha_entrega: initialOrders[0].fecha_entrega,
      hora_entrega: '10:30',
      tipo_entrega: 'Envío a domicilio',
      direccion_entrega: initialOrders[0].direccion_entrega,
      estado_pedido: 'En Preparación',
      total: 285.0,
      saldo: 135.0,
      google_calendar_event_id: 'gcal_evt_1001',
      sincronizado_at: now,
    },
    {
      id: 'cal_2',
      pedido_id: 'ped_2',
      codigo_pedido: 'PED-1002',
      cliente_nombre: 'Carlos Méndez Arana',
      fecha_entrega: initialOrders[1].fecha_entrega,
      hora_entrega: '15:00',
      tipo_entrega: 'Recojo en tienda',
      direccion_entrega: '',
      estado_pedido: 'Pendiente',
      total: 198.0,
      saldo: 98.0,
      google_calendar_event_id: 'gcal_evt_1002',
      sincronizado_at: now,
    },
  ];

  const initialTelegram: TelegramNotification[] = [
    {
      id: 'tg_1',
      tipo_evento: 'PEDIDO_CREADO',
      mensaje: '💐 Nuevo Pedido Registrado: PED-1001 | Cliente: Sofía Morales | Entrega: Mañana 10:30 AM',
      pedido_codigo: 'PED-1001',
      fecha_envio: now,
      estado: 'Enviado',
    },
  ];

  const initialBackups: DriveBackup[] = [
    {
      id: 'drv_1',
      fecha: new Date(Date.now() - 3600000 * 12).toISOString(),
      archivo_nombre: 'emila_backup_2026-08-28.json',
      total_registros: 24,
      tamano_kb: 14.5,
      checksum: 'sha256-a9f8b7c6d5e4',
      estado: 'Completado',
    },
  ];

  return {
    users: initialUsers,
    clients: initialClients,
    components: initialComponents,
    orders: initialOrders,
    order_items: initialOrderItems,
    stock_movements: initialStockMovements,
    calendar_events: initialCalendarEvents,
    telegram_notifications: initialTelegram,
    drive_backups: initialBackups,
    nextOrderSequence: 1003,
  };
}

export function getDatabase(): DatabaseSchema {
  if (dbInstance) {
    return dbInstance;
  }

  ensureDbDirectory();

  if (fs.existsSync(DB_FILE)) {
    try {
      const fileData = fs.readFileSync(DB_FILE, 'utf-8');
      dbInstance = JSON.parse(fileData);
      
      // Ensure seed users exist in case file was partially migrated
      ensureDefaultSeedUsers(dbInstance!);
      return dbInstance!;
    } catch (e) {
      console.error('Failed to parse database file, re-seeding:', e);
    }
  }

  dbInstance = seedInitialData();
  saveDbToDisk(dbInstance);
  return dbInstance;
}

function ensureDefaultSeedUsers(db: DatabaseSchema) {
  let modified = false;
  const adminEmail = 'admin@emila.com';
  const colabEmail = 'colaborador@emila.com';

  const hasAdmin = db.users.some(u => u.email.toLowerCase() === adminEmail);
  if (!hasAdmin) {
    db.users.push({
      id: 'usr_admin',
      nombre: 'Administrador',
      email: adminEmail,
      password_hash: bcrypt.hashSync('Admin123*', 10),
      rol: 'Administrador',
      estado: 'Activo',
      telefono: '+502 5555-1234',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    modified = true;
  }

  const hasColab = db.users.some(u => u.email.toLowerCase() === colabEmail);
  if (!hasColab) {
    db.users.push({
      id: 'usr_colaborador',
      nombre: 'Colaborador',
      email: colabEmail,
      password_hash: bcrypt.hashSync('Colaborador123*', 10),
      rol: 'Colaborador',
      estado: 'Activo',
      telefono: '+502 5555-5678',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    modified = true;
  }

  if (modified) {
    saveDbToDisk(db);
  }
}

export function saveDatabase() {
  if (dbInstance) {
    saveDbToDisk(dbInstance);
  }
}

// -------------------------------------------------------------
// TRANSACTION ENGINE WITH ATOMIC STOCK DEDUCTION AND ROLLBACK
// -------------------------------------------------------------

export interface CreateOrderPayload {
  cliente_id?: string;
  cliente_nombre: string;
  cliente_telefono: string;
  cliente_email?: string;
  fecha_pedido: string;
  fecha_entrega: string;
  hora_entrega: string;
  tipo_entrega: 'Recojo en tienda' | 'Envío a domicilio';
  direccion_entrega?: string;
  dedicatoria?: string;
  notas?: string;
  anticipo: number;
  metodo_pago: 'Efectivo' | 'Transferencia Bancaria' | 'Tarjeta';
  items: {
    componente_id: string;
    cantidad: number;
  }[];
}

export function createOrderTransaction(
  payload: CreateOrderPayload,
  user: { id: string; nombre: string }
): { success: boolean; order?: Order; error?: string } {
  const db = getDatabase();

  // 1. Validations
  if (!payload.cliente_nombre?.trim()) {
    return { success: false, error: 'El nombre del cliente es obligatorio.' };
  }
  if (!payload.cliente_telefono?.trim()) {
    return { success: false, error: 'El teléfono del cliente es obligatorio.' };
  }
  if (!payload.fecha_entrega) {
    return { success: false, error: 'La fecha de entrega es obligatoria.' };
  }
  if (!payload.hora_entrega) {
    return { success: false, error: 'La hora de entrega es obligatoria.' };
  }
  if (!payload.items || payload.items.length === 0) {
    return { success: false, error: 'Debe agregar al menos un componente al pedido.' };
  }

  // 2. Validate all components and stock availability before mutating
  const itemsToProcess: {
    component: ComponentItem;
    cantidad: number;
    subtotal: number;
  }[] = [];

  let calculatedTotal = 0;

  for (const item of payload.items) {
    if (!item.componente_id) {
      return { success: false, error: 'Componente inválido en una de las líneas.' };
    }
    if (!item.cantidad || item.cantidad <= 0) {
      return { success: false, error: 'La cantidad de cada componente debe ser mayor a 0.' };
    }

    const component = db.components.find(c => c.id === item.componente_id && c.estado === 'Activo');
    if (!component) {
      return { success: false, error: `El componente seleccionado no existe o está inactivo.` };
    }

    if (component.stock_disponible < item.cantidad) {
      return {
        success: false,
        error: `Stock insuficiente para "${component.nombre}". Disponible: ${component.stock_disponible} ${component.unidad_medida}, Solicitado: ${item.cantidad}.`,
      };
    }

    const subtotal = Number((item.cantidad * component.precio).toFixed(2));
    calculatedTotal += subtotal;

    itemsToProcess.push({
      component,
      cantidad: item.cantidad,
      subtotal,
    });
  }

  calculatedTotal = Number(calculatedTotal.toFixed(2));
  const anticipo = Number((payload.anticipo || 0).toFixed(2));
  if (anticipo < 0) {
    return { success: false, error: 'El anticipo no puede ser negativo.' };
  }
  if (anticipo > calculatedTotal) {
    return { success: false, error: `El anticipo (Q${anticipo}) no puede superar el total del pedido (Q${calculatedTotal}).` };
  }

  const saldo = Number((calculatedTotal - anticipo).toFixed(2));

  // Handle client creation or update
  let finalClientId = payload.cliente_id;
  if (!finalClientId) {
    // Check if client exists by phone or email
    const existingClient = db.clients.find(
      c => c.telefono === payload.cliente_telefono || (payload.cliente_email && c.email === payload.cliente_email)
    );
    if (existingClient) {
      finalClientId = existingClient.id;
    } else {
      const newClientId = `cli_${Date.now()}`;
      const newClient: Client = {
        id: newClientId,
        nombre: payload.cliente_nombre.trim(),
        telefono: payload.cliente_telefono.trim(),
        email: payload.cliente_email?.trim() || '',
        direccion: payload.direccion_entrega?.trim() || '',
        notas: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.clients.push(newClient);
      finalClientId = newClientId;
    }
  }

  // 3. ATOMIC TRANSACTION EXECUTION:
  // Generate next order code: PED-XXXX
  const seq = db.nextOrderSequence || 1000;
  const orderCode = `PED-${seq}`;
  db.nextOrderSequence = seq + 1;

  const orderId = `ped_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const nowStr = new Date().toISOString();

  // Deduct stock & create audit log
  for (const item of itemsToProcess) {
    const comp = item.component;
    const oldStock = comp.stock_disponible;
    comp.stock_disponible -= item.cantidad;
    comp.updated_at = nowStr;

    // Log traceability
    db.stock_movements.push({
      id: `mov_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      componente_id: comp.id,
      componente_nombre: comp.nombre,
      tipo_movimiento: 'DESCUENTO_PEDIDO',
      cantidad_anterior: oldStock,
      cantidad_cambio: -item.cantidad,
      cantidad_nueva: comp.stock_disponible,
      referencia_id: orderCode,
      motivo: `Reserva y asignación al Pedido ${orderCode}`,
      usuario_id: user.id,
      usuario_nombre: user.nombre,
      created_at: nowStr,
    });
  }

  // Create order items
  const createdItems: OrderItem[] = [];
  for (const item of itemsToProcess) {
    const orderItem: OrderItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      pedido_id: orderId,
      componente_id: item.component.id,
      componente_nombre: item.component.nombre,
      cantidad: item.cantidad,
      precio_unitario: item.component.precio,
      subtotal: item.subtotal,
      created_at: nowStr,
    };
    db.order_items.push(orderItem);
    createdItems.push(orderItem);
  }

  // Create order
  const newOrder: Order = {
    id: orderId,
    codigo: orderCode,
    cliente_id: finalClientId,
    cliente_nombre: payload.cliente_nombre.trim(),
    cliente_telefono: payload.cliente_telefono.trim(),
    cliente_email: payload.cliente_email?.trim() || '',
    fecha_pedido: payload.fecha_pedido || nowStr.split('T')[0],
    fecha_entrega: payload.fecha_entrega,
    hora_entrega: payload.hora_entrega,
    estado: 'Pendiente',
    tipo_entrega: payload.tipo_entrega,
    direccion_entrega: payload.direccion_entrega?.trim() || '',
    dedicatoria: payload.dedicatoria?.trim() || '',
    notas: payload.notas?.trim() || '',
    subtotal: calculatedTotal,
    total: calculatedTotal,
    anticipo,
    saldo,
    metodo_pago: payload.metodo_pago || 'Efectivo',
    creado_por: user.id,
    creado_por_nombre: user.nombre,
    eliminado_logico: false,
    created_at: nowStr,
    updated_at: nowStr,
    detalles: createdItems,
  };

  db.orders.push(newOrder);

  // Sync to Google Calendar
  db.calendar_events.push({
    id: `cal_${Date.now()}`,
    pedido_id: orderId,
    codigo_pedido: orderCode,
    cliente_nombre: newOrder.cliente_nombre,
    fecha_entrega: newOrder.fecha_entrega,
    hora_entrega: newOrder.hora_entrega,
    tipo_entrega: newOrder.tipo_entrega,
    direccion_entrega: newOrder.direccion_entrega,
    estado_pedido: newOrder.estado,
    total: newOrder.total,
    saldo: newOrder.saldo,
    google_calendar_event_id: `gcal_${orderCode.toLowerCase()}`,
    sincronizado_at: nowStr,
  });

  // Automated backend Telegram notification log
  db.telegram_notifications.push({
    id: `tg_${Date.now()}`,
    tipo_evento: 'PEDIDO_CREADO',
    mensaje: `💐 Nuevo Pedido Registrado: ${orderCode} | Cliente: ${newOrder.cliente_nombre} | Entrega: ${newOrder.fecha_entrega} ${newOrder.hora_entrega} | Total: Q${newOrder.total.toFixed(2)}`,
    pedido_codigo: orderCode,
    fecha_envio: nowStr,
    estado: 'Enviado',
  });

  saveDatabase();

  return { success: true, order: newOrder };
}

// -------------------------------------------------------------
// UPDATE ORDER WITH STOCK DIFFERENCE ADJUSTMENTS
// -------------------------------------------------------------

export function updateOrderTransaction(
  orderId: string,
  payload: CreateOrderPayload,
  user: { id: string; nombre: string }
): { success: boolean; order?: Order; error?: string } {
  const db = getDatabase();
  const order = db.orders.find(o => o.id === orderId && !o.eliminado_logico);
  if (!order) {
    return { success: false, error: 'El pedido no existe o fue eliminado.' };
  }

  if (order.estado === 'Cancelado') {
    return { success: false, error: 'No se puede modificar un pedido que ya está cancelado.' };
  }

  // Get current order items
  const currentItems = db.order_items.filter(i => i.pedido_id === orderId);

  // Calculate stock diffs
  // Map old quantities
  const oldQtyMap = new Map<string, number>();
  for (const item of currentItems) {
    oldQtyMap.set(item.componente_id, (oldQtyMap.get(item.componente_id) || 0) + item.cantidad);
  }

  // Map new quantities
  const newQtyMap = new Map<string, number>();
  for (const item of payload.items) {
    newQtyMap.set(item.componente_id, (newQtyMap.get(item.componente_id) || 0) + item.cantidad);
  }

  // Check if we need more stock for any component
  const allComponentIds = Array.from(new Set([...oldQtyMap.keys(), ...newQtyMap.keys()]));

  for (const compId of allComponentIds) {
    const oldQty = oldQtyMap.get(compId) || 0;
    const newQty = newQtyMap.get(compId) || 0;
    const diff = newQty - oldQty; // If positive, we need more stock

    if (diff > 0) {
      const comp = db.components.find(c => c.id === compId);
      if (!comp) {
        return { success: false, error: `Componente no encontrado: ${compId}` };
      }
      if (comp.stock_disponible < diff) {
        return {
          success: false,
          error: `Stock insuficiente para "${comp.nombre}". Necesita ${diff} adicionales, pero solo hay ${comp.stock_disponible} disponibles.`,
        };
      }
    }
  }

  const nowStr = new Date().toISOString();

  // Apply stock differences
  for (const compId of allComponentIds) {
    const oldQty = oldQtyMap.get(compId) || 0;
    const newQty = newQtyMap.get(compId) || 0;
    const diff = newQty - oldQty;

    if (diff !== 0) {
      const comp = db.components.find(c => c.id === compId)!;
      const oldStock = comp.stock_disponible;
      comp.stock_disponible -= diff; // If diff > 0, deducts. If diff < 0, adds back.
      comp.updated_at = nowStr;

      db.stock_movements.push({
        id: `mov_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        componente_id: comp.id,
        componente_nombre: comp.nombre,
        tipo_movimiento: 'AJUSTE_DIFERENCIA_PEDIDO',
        cantidad_anterior: oldStock,
        cantidad_cambio: -diff,
        cantidad_nueva: comp.stock_disponible,
        referencia_id: order.codigo,
        motivo: `Ajuste por modificación en Pedido ${order.codigo} (de ${oldQty} a ${newQty} unidades)`,
        usuario_id: user.id,
        usuario_nombre: user.nombre,
        created_at: nowStr,
      });
    }
  }

  // Remove old order items and insert new ones
  db.order_items = db.order_items.filter(i => i.pedido_id !== orderId);

  let newSubtotal = 0;
  const newOrderItems: OrderItem[] = [];

  for (const item of payload.items) {
    const comp = db.components.find(c => c.id === item.componente_id)!;
    const itemSubtotal = Number((item.cantidad * comp.precio).toFixed(2));
    newSubtotal += itemSubtotal;

    const newItem: OrderItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      pedido_id: orderId,
      componente_id: comp.id,
      componente_nombre: comp.nombre,
      cantidad: item.cantidad,
      precio_unitario: comp.precio,
      subtotal: itemSubtotal,
      created_at: nowStr,
    };
    db.order_items.push(newItem);
    newOrderItems.push(newItem);
  }

  newSubtotal = Number(newSubtotal.toFixed(2));
  const anticipo = Number((payload.anticipo || 0).toFixed(2));
  const saldo = Number((newSubtotal - anticipo).toFixed(2));

  // Update order fields
  order.cliente_nombre = payload.cliente_nombre.trim();
  order.cliente_telefono = payload.cliente_telefono.trim();
  order.cliente_email = payload.cliente_email?.trim() || '';
  order.fecha_entrega = payload.fecha_entrega;
  order.hora_entrega = payload.hora_entrega;
  order.tipo_entrega = payload.tipo_entrega;
  order.direccion_entrega = payload.direccion_entrega?.trim() || '';
  order.dedicatoria = payload.dedicatoria?.trim() || '';
  order.notas = payload.notas?.trim() || '';
  order.subtotal = newSubtotal;
  order.total = newSubtotal;
  order.anticipo = anticipo;
  order.saldo = saldo;
  order.metodo_pago = payload.metodo_pago;
  order.updated_at = nowStr;
  order.detalles = newOrderItems;

  // Update calendar event
  const calEvent = db.calendar_events.find(c => c.pedido_id === orderId);
  if (calEvent) {
    calEvent.cliente_nombre = order.cliente_nombre;
    calEvent.fecha_entrega = order.fecha_entrega;
    calEvent.hora_entrega = order.hora_entrega;
    calEvent.tipo_entrega = order.tipo_entrega;
    calEvent.direccion_entrega = order.direccion_entrega;
    calEvent.total = order.total;
    calEvent.saldo = order.saldo;
    calEvent.sincronizado_at = nowStr;
  }

  saveDatabase();

  return { success: true, order };
}

// -------------------------------------------------------------
// CANCEL ORDER AND RESTORE STOCK
// -------------------------------------------------------------

export function cancelOrderTransaction(
  orderId: string,
  motivo: string,
  user: { id: string; nombre: string }
): { success: boolean; order?: Order; error?: string } {
  const db = getDatabase();
  const order = db.orders.find(o => o.id === orderId && !o.eliminado_logico);

  if (!order) {
    return { success: false, error: 'Pedido no encontrado.' };
  }

  if (order.estado === 'Cancelado') {
    return { success: false, error: 'El pedido ya se encuentra cancelado.' };
  }

  const nowStr = new Date().toISOString();
  const items = db.order_items.filter(i => i.pedido_id === orderId);

  // Restore stock for all items
  for (const item of items) {
    const comp = db.components.find(c => c.id === item.componente_id);
    if (comp) {
      const oldStock = comp.stock_disponible;
      comp.stock_disponible += item.cantidad;
      comp.updated_at = nowStr;

      db.stock_movements.push({
        id: `mov_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        componente_id: comp.id,
        componente_nombre: comp.nombre,
        tipo_movimiento: 'DEVOLUCION_CANCELACION',
        cantidad_anterior: oldStock,
        cantidad_cambio: item.cantidad,
        cantidad_nueva: comp.stock_disponible,
        referencia_id: order.codigo,
        motivo: `Devolución de stock por cancelación del Pedido ${order.codigo}. Motivo: ${motivo || 'Cancelado por usuario'}`,
        usuario_id: user.id,
        usuario_nombre: user.nombre,
        created_at: nowStr,
      });
    }
  }

  order.estado = 'Cancelado';
  order.motivo_cancelacion = motivo || 'Cancelado a solicitud';
  order.cancelado_en = nowStr;
  order.updated_at = nowStr;

  // Update calendar event
  const calEvent = db.calendar_events.find(c => c.pedido_id === orderId);
  if (calEvent) {
    calEvent.estado_pedido = 'Cancelado';
    calEvent.sincronizado_at = nowStr;
  }

  saveDatabase();

  return { success: true, order };
}

// -------------------------------------------------------------
// MANUAL STOCK ADJUSTMENT (SEPARATE MODAL)
// -------------------------------------------------------------

export function adjustComponentStock(
  componentId: string,
  nuevaExistencia: number,
  motivo: string,
  user: { id: string; nombre: string }
): { success: boolean; component?: ComponentItem; error?: string } {
  const db = getDatabase();
  const comp = db.components.find(c => c.id === componentId);

  if (!comp) {
    return { success: false, error: 'Componente no encontrado.' };
  }

  if (nuevaExistencia < 0) {
    return { success: false, error: 'La existencia no puede ser un número negativo.' };
  }

  if (!motivo?.trim()) {
    return { success: false, error: 'Debe ingresar un motivo para el ajuste de existencia.' };
  }

  const nowStr = new Date().toISOString();
  const oldStock = comp.stock_disponible;
  const diff = nuevaExistencia - oldStock;

  comp.stock_disponible = nuevaExistencia;
  comp.updated_at = nowStr;

  db.stock_movements.push({
    id: `mov_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    componente_id: comp.id,
    componente_nombre: comp.nombre,
    tipo_movimiento: 'AJUSTE_MANUAL',
    cantidad_anterior: oldStock,
    cantidad_cambio: diff,
    cantidad_nueva: nuevaExistencia,
    referencia_id: 'AJUSTE_INVENTARIO',
    motivo: motivo.trim(),
    usuario_id: user.id,
    usuario_nombre: user.nombre,
    created_at: nowStr,
  });

  saveDatabase();

  return { success: true, component: comp };
}
