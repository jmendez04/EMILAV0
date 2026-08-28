import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import {
  getDatabase,
  saveDatabase,
  createOrderTransaction,
  updateOrderTransaction,
  cancelOrderTransaction,
  adjustComponentStock,
  CreateOrderPayload,
} from './src/server/db.ts';
import { GoogleCalendarService } from './src/server/services/calendar.ts';
import { TelegramNotificationService } from './src/server/services/telegram.ts';
import { GoogleDriveBackupService } from './src/server/services/drive.ts';
import { OrderStatus, UserRole } from './src/server/types.ts';

const JWT_SECRET = process.env.JWT_SECRET || 'emila_floristeria_secure_secret_token_2026';
const PORT = 3000;

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    rol: UserRole;
    nombre: string;
  };
}

// -------------------------------------------------------------
// AUTHENTICATION MIDDLEWARES
// -------------------------------------------------------------

function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acceso no autorizado. Inicie sesión para continuar.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded: any) => {
    if (err || !decoded) {
      return res.status(403).json({ error: 'Sesión expirada o token inválido.' });
    }

    const db = getDatabase();
    const userInDb = db.users.find(u => u.id === decoded.id);

    if (!userInDb) {
      return res.status(403).json({ error: 'El usuario ya no existe en el sistema.' });
    }

    if (userInDb.estado === 'Inactivo') {
      return res.status(403).json({ error: 'Usuario desactivado. Contacte a un administrador.' });
    }

    req.user = {
      id: userInDb.id,
      email: userInDb.email,
      rol: userInDb.rol,
      nombre: userInDb.nombre,
    };

    next();
  });
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.user?.rol !== 'Administrador') {
    return res.status(403).json({
      error: 'Acceso denegado: Esta acción requiere permisos de Administrador.',
    });
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Trigger initial Telegram and Drive background checks
  TelegramNotificationService.notifyUpcomingOrders();
  GoogleDriveBackupService.performAutomatedBackup();

  // -------------------------------------------------------------
  // AUTH ROUTES
  // -------------------------------------------------------------

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Ingrese correo y contraseña.' });
    }

    const db = getDatabase();
    const user = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

    if (!user) {
      return res.status(401).json({ error: 'Credenciales incorrectas. Verifique correo y contraseña.' });
    }

    if (user.estado === 'Inactivo') {
      return res.status(403).json({ error: 'Esta cuenta ha sido desactivada. Comuníquese con el administrador.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Credenciales incorrectas. Verifique correo y contraseña.' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        rol: user.rol,
        nombre: user.nombre,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        estado: user.estado,
        telefono: user.telefono || '',
      },
    });
  });

  app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const db = getDatabase();
    const user = db.users.find(u => u.id === req.user?.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    res.json({
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        estado: user.estado,
        telefono: user.telefono || '',
        created_at: user.created_at,
      },
    });
  });

  app.put('/api/auth/profile', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const { nombre, telefono } = req.body;
    if (!nombre?.trim()) {
      return res.status(400).json({ error: 'El nombre es obligatorio.' });
    }

    const db = getDatabase();
    const user = db.users.find(u => u.id === req.user?.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    user.nombre = nombre.trim();
    user.telefono = telefono?.trim() || '';
    user.updated_at = new Date().toISOString();

    saveDatabase();

    res.json({
      message: 'Perfil actualizado correctamente.',
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        estado: user.estado,
        telefono: user.telefono || '',
      },
    });
  });

  app.put('/api/auth/change-password', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Debe ingresar la contraseña actual y la nueva contraseña.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres.' });
    }

    const db = getDatabase();
    const user = db.users.find(u => u.id === req.user?.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    const isMatch = bcrypt.compareSync(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'La contraseña actual no es correcta.' });
    }

    user.password_hash = bcrypt.hashSync(newPassword, 10);
    user.updated_at = new Date().toISOString();

    saveDatabase();

    res.json({ message: 'Contraseña actualizada correctamente.' });
  });

  // -------------------------------------------------------------
  // ORDERS ROUTES (PAGINATION, SEARCH, CRUD, ATOMIC STOCK)
  // -------------------------------------------------------------

  app.get('/api/orders', authenticateToken, (req: Request, res: Response) => {
    const db = getDatabase();
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = ((req.query.search as string) || '').trim().toLowerCase();
    const status = (req.query.status as string) || '';
    const startDate = (req.query.startDate as string) || '';
    const endDate = (req.query.endDate as string) || '';
    const sortBy = (req.query.sortBy as string) || 'fecha_entrega';
    const sortOrder = (req.query.sortOrder as string) || 'asc';

    let filtered = db.orders.filter(o => !o.eliminado_logico);

    if (search) {
      filtered = filtered.filter(
        o =>
          o.codigo.toLowerCase().includes(search) ||
          o.cliente_nombre.toLowerCase().includes(search) ||
          o.cliente_telefono.toLowerCase().includes(search)
      );
    }

    if (status) {
      filtered = filtered.filter(o => o.estado === status);
    }

    if (startDate) {
      filtered = filtered.filter(o => o.fecha_entrega >= startDate);
    }
    if (endDate) {
      filtered = filtered.filter(o => o.fecha_entrega <= endDate);
    }

    // Sort
    filtered.sort((a: any, b: any) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      if (sortBy === 'fecha_entrega') {
        valA = `${a.fecha_entrega} ${a.hora_entrega}`;
        valB = `${b.fecha_entrega} ${b.hora_entrega}`;
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedOrders = filtered.slice(startIndex, startIndex + limit);

    // Attach item count and items summary
    const ordersWithDetails = paginatedOrders.map(order => {
      const items = db.order_items.filter(i => i.pedido_id === order.id);
      return {
        ...order,
        itemCount: items.length,
        itemsSummary: items.map(i => `${i.cantidad}x ${i.componente_nombre}`).join(', '),
      };
    });

    res.json({
      orders: ordersWithDetails,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  });

  app.get('/api/orders/:id', authenticateToken, (req: Request, res: Response) => {
    const db = getDatabase();
    const order = db.orders.find(o => o.id === req.params.id && !o.eliminado_logico);

    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado.' });
    }

    const items = db.order_items.filter(i => i.pedido_id === order.id);
    res.json({
      order: {
        ...order,
        detalles: items,
      },
    });
  });

  app.post('/api/orders', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const payload: CreateOrderPayload = req.body;
    const result = createOrderTransaction(payload, {
      id: req.user!.id,
      nombre: req.user!.nombre,
    });

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.status(201).json({
      message: `Pedido ${result.order?.codigo} guardado correctamente.`,
      order: result.order,
    });
  });

  app.put('/api/orders/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const payload: CreateOrderPayload = req.body;
    const result = updateOrderTransaction(req.params.id, payload, {
      id: req.user!.id,
      nombre: req.user!.nombre,
    });

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.json({
      message: 'Pedido actualizado correctamente.',
      order: result.order,
    });
  });

  app.patch('/api/orders/:id/status', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const { nuevoEstado, motivoCancelacion } = req.body;
    const db = getDatabase();
    const order = db.orders.find(o => o.id === req.params.id && !o.eliminado_logico);

    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado.' });
    }

    // Role check for status updates
    if (req.user?.rol === 'Colaborador') {
      const allowedColabTransitions = ['En Preparación', 'Listo para Entrega'];
      if (!allowedColabTransitions.includes(nuevoEstado)) {
        return res.status(403).json({
          error: 'Los colaboradores solo pueden marcar pedidos como "En Preparación" o "Listo para Entrega".',
        });
      }
    }

    if (nuevoEstado === 'Cancelado') {
      const cancelResult = cancelOrderTransaction(req.params.id, motivoCancelacion || 'Cancelado por usuario', {
        id: req.user!.id,
        nombre: req.user!.nombre,
      });

      if (!cancelResult.success) {
        return res.status(400).json({ error: cancelResult.error });
      }

      return res.json({
        message: 'Pedido cancelado correctamente y stock devuelto al inventario.',
        order: cancelResult.order,
      });
    }

    // Direct status update
    order.estado = nuevoEstado as OrderStatus;
    order.updated_at = new Date().toISOString();
    if (nuevoEstado === 'Entregado') {
      order.entregado_en = new Date().toISOString();
    }

    GoogleCalendarService.syncOrderEvent(order);
    saveDatabase();

    res.json({
      message: 'Estado actualizado correctamente.',
      order,
    });
  });

  app.post('/api/orders/:id/cancel', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    const { motivo } = req.body;
    const result = cancelOrderTransaction(req.params.id, motivo, {
      id: req.user!.id,
      nombre: req.user!.nombre,
    });

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.json({
      message: 'Pedido cancelado correctamente y existencias restauradas.',
      order: result.order,
    });
  });

  app.delete('/api/orders/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const db = getDatabase();
    const order = db.orders.find(o => o.id === req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado.' });
    }

    // If order was not cancelled, return stock before deleting
    if (order.estado !== 'Cancelado' && !order.eliminado_logico) {
      cancelOrderTransaction(req.params.id, 'Eliminación lógica de pedido', {
        id: req.user!.id,
        nombre: req.user!.nombre,
      });
    }

    order.eliminado_logico = true;
    order.updated_at = new Date().toISOString();

    saveDatabase();

    res.json({ message: 'Pedido eliminado correctamente del sistema.' });
  });

  // -------------------------------------------------------------
  // COMPONENTS / INVENTORY ROUTES
  // -------------------------------------------------------------

  app.get('/api/components', authenticateToken, (req: Request, res: Response) => {
    const db = getDatabase();
    const search = ((req.query.search as string) || '').trim().toLowerCase();
    const categoria = (req.query.categoria as string) || '';
    const estado = (req.query.estado as string) || '';

    let items = [...db.components];

    if (search) {
      items = items.filter(
        c =>
          c.nombre.toLowerCase().includes(search) ||
          c.categoria.toLowerCase().includes(search) ||
          c.descripcion.toLowerCase().includes(search)
      );
    }

    if (categoria) {
      items = items.filter(c => c.categoria === categoria);
    }

    if (estado) {
      items = items.filter(c => c.estado === estado);
    }

    res.json({ components: items });
  });

  app.post('/api/components', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { nombre, categoria, descripcion, precio, stock_disponible, stock_minimo, unidad_medida } = req.body;

    if (!nombre?.trim()) {
      return res.status(400).json({ error: 'El nombre del componente es obligatorio.' });
    }
    if (precio === undefined || Number(precio) < 0) {
      return res.status(400).json({ error: 'El precio debe ser un número mayor o igual a 0.' });
    }
    if (stock_disponible === undefined || Number(stock_disponible) < 0) {
      return res.status(400).json({ error: 'El stock disponible no puede ser negativo.' });
    }

    const db = getDatabase();
    const nowStr = new Date().toISOString();
    const newComponent: any = {
      id: `cmp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      nombre: nombre.trim(),
      categoria: categoria?.trim() || 'General',
      descripcion: descripcion?.trim() || '',
      precio: Number(Number(precio).toFixed(2)),
      stock_disponible: Number(stock_disponible),
      stock_minimo: Number(stock_minimo) || 5,
      unidad_medida: unidad_medida?.trim() || 'Unidad',
      estado: 'Activo',
      created_at: nowStr,
      updated_at: nowStr,
    };

    db.components.push(newComponent);

    // Initial stock trace
    db.stock_movements.push({
      id: `mov_${Date.now()}`,
      componente_id: newComponent.id,
      componente_nombre: newComponent.nombre,
      tipo_movimiento: 'AJUSTE_MANUAL',
      cantidad_anterior: 0,
      cantidad_cambio: newComponent.stock_disponible,
      cantidad_nueva: newComponent.stock_disponible,
      referencia_id: 'REGISTRO_INICIAL',
      motivo: 'Alta y registro de nuevo componente en catálogo',
      usuario_id: req.user!.id,
      usuario_nombre: req.user!.nombre,
      created_at: nowStr,
    });

    saveDatabase();

    res.status(201).json({
      message: 'Componente creado correctamente.',
      component: newComponent,
    });
  });

  // EDIT COMPONENT (Metadata only, not stock!)
  app.put('/api/components/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { nombre, categoria, descripcion, precio, stock_minimo, unidad_medida, estado } = req.body;
    const db = getDatabase();
    const comp = db.components.find(c => c.id === req.params.id);

    if (!comp) {
      return res.status(404).json({ error: 'Componente no encontrado.' });
    }

    if (!nombre?.trim()) {
      return res.status(400).json({ error: 'El nombre del componente es obligatorio.' });
    }
    if (precio === undefined || Number(precio) < 0) {
      return res.status(400).json({ error: 'El precio debe ser mayor o igual a 0.' });
    }

    comp.nombre = nombre.trim();
    comp.categoria = categoria?.trim() || comp.categoria;
    comp.descripcion = descripcion?.trim() || '';
    comp.precio = Number(Number(precio).toFixed(2));
    comp.stock_minimo = stock_minimo !== undefined ? Number(stock_minimo) : comp.stock_minimo;
    comp.unidad_medida = unidad_medida?.trim() || comp.unidad_medida;
    if (estado === 'Activo' || estado === 'Inactivo') {
      comp.estado = estado;
    }
    comp.updated_at = new Date().toISOString();

    saveDatabase();

    res.json({
      message: 'Componente actualizado correctamente.',
      component: comp,
    });
  });

  // ADJUST STOCK (Separate modal with reason and audit log)
  app.post('/api/components/:id/adjust-stock', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { nuevaExistencia, motivo } = req.body;
    const result = adjustComponentStock(req.params.id, Number(nuevaExistencia), motivo, {
      id: req.user!.id,
      nombre: req.user!.nombre,
    });

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.json({
      message: 'Existencia ajustada correctamente.',
      component: result.component,
    });
  });

  app.get('/api/components/:id/stock-history', authenticateToken, (req: Request, res: Response) => {
    const db = getDatabase();
    const history = db.stock_movements
      .filter(m => m.componente_id === req.params.id)
      .reverse();

    res.json({ history });
  });

  // -------------------------------------------------------------
  // CLIENTS ROUTES
  // -------------------------------------------------------------

  app.get('/api/clients', authenticateToken, (req: Request, res: Response) => {
    const db = getDatabase();
    const search = ((req.query.search as string) || '').trim().toLowerCase();

    let list = [...db.clients];
    if (search) {
      list = list.filter(
        c =>
          c.nombre.toLowerCase().includes(search) ||
          c.telefono.toLowerCase().includes(search) ||
          (c.email && c.email.toLowerCase().includes(search))
      );
    }

    res.json({ clients: list });
  });

  app.post('/api/clients', authenticateToken, (req: Request, res: Response) => {
    const { nombre, telefono, email, direccion, notas } = req.body;

    if (!nombre?.trim()) {
      return res.status(400).json({ error: 'El nombre del cliente es obligatorio.' });
    }
    if (!telefono?.trim()) {
      return res.status(400).json({ error: 'El teléfono del cliente es obligatorio.' });
    }

    const db = getDatabase();
    const nowStr = new Date().toISOString();
    const newClient: any = {
      id: `cli_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      email: email?.trim() || '',
      direccion: direccion?.trim() || '',
      notas: notas?.trim() || '',
      created_at: nowStr,
      updated_at: nowStr,
    };

    db.clients.push(newClient);
    saveDatabase();

    res.status(201).json({
      message: 'Cliente registrado correctamente.',
      client: newClient,
    });
  });

  app.put('/api/clients/:id', authenticateToken, (req: Request, res: Response) => {
    const { nombre, telefono, email, direccion, notas } = req.body;
    const db = getDatabase();
    const client = db.clients.find(c => c.id === req.params.id);

    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado.' });
    }

    if (!nombre?.trim()) {
      return res.status(400).json({ error: 'El nombre del cliente es obligatorio.' });
    }
    if (!telefono?.trim()) {
      return res.status(400).json({ error: 'El teléfono es obligatorio.' });
    }

    client.nombre = nombre.trim();
    client.telefono = telefono.trim();
    client.email = email?.trim() || '';
    client.direccion = direccion?.trim() || '';
    client.notas = notas?.trim() || '';
    client.updated_at = new Date().toISOString();

    saveDatabase();

    res.json({
      message: 'Cliente actualizado correctamente.',
      client,
    });
  });

  app.get('/api/clients/:id/orders', authenticateToken, (req: Request, res: Response) => {
    const db = getDatabase();
    const clientOrders = db.orders.filter(o => o.cliente_id === req.params.id && !o.eliminado_logico);
    res.json({ orders: clientOrders });
  });

  // -------------------------------------------------------------
  // USERS & ROLES ROUTES (ADMIN ONLY)
  // -------------------------------------------------------------

  app.get('/api/users', authenticateToken, requireAdmin, (req: Request, res: Response) => {
    const db = getDatabase();
    const search = ((req.query.search as string) || '').trim().toLowerCase();

    let users = db.users.map(u => ({
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      rol: u.rol,
      estado: u.estado,
      telefono: u.telefono || '',
      created_at: u.created_at,
      updated_at: u.updated_at,
    }));

    if (search) {
      users = users.filter(
        u =>
          u.nombre.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search) ||
          u.rol.toLowerCase().includes(search)
      );
    }

    res.json({ users });
  });

  app.post('/api/users', authenticateToken, requireAdmin, (req: Request, res: Response) => {
    const { nombre, email, password, rol, telefono } = req.body;

    if (!nombre?.trim() || !email?.trim() || !password?.trim() || !rol) {
      return res.status(400).json({ error: 'Todos los campos obligatorios deben ser completados.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    const db = getDatabase();
    const existing = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (existing) {
      return res.status(400).json({ error: 'Ya existe un usuario con este correo electrónico.' });
    }

    const nowStr = new Date().toISOString();
    const newUser: any = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      password_hash: bcrypt.hashSync(password, 10),
      rol: rol === 'Administrador' ? 'Administrador' : 'Colaborador',
      estado: 'Activo',
      telefono: telefono?.trim() || '',
      created_at: nowStr,
      updated_at: nowStr,
    };

    db.users.push(newUser);
    saveDatabase();

    res.status(201).json({
      message: 'Usuario registrado correctamente.',
      user: {
        id: newUser.id,
        nombre: newUser.nombre,
        email: newUser.email,
        rol: newUser.rol,
        estado: newUser.estado,
        telefono: newUser.telefono,
      },
    });
  });

  app.put('/api/users/:id', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { nombre, email, rol, telefono, password } = req.body;
    const db = getDatabase();
    const user = db.users.find(u => u.id === req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    if (!nombre?.trim() || !email?.trim()) {
      return res.status(400).json({ error: 'Nombre y correo son requeridos.' });
    }

    // Check duplicate email
    const duplicate = db.users.find(
      u => u.id !== user.id && u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (duplicate) {
      return res.status(400).json({ error: 'El correo electrónico ya está registrado por otro usuario.' });
    }

    user.nombre = nombre.trim();
    user.email = email.trim().toLowerCase();
    if (rol === 'Administrador' || rol === 'Colaborador') {
      user.rol = rol;
    }
    user.telefono = telefono?.trim() || '';

    if (password && password.trim().length >= 6) {
      user.password_hash = bcrypt.hashSync(password.trim(), 10);
    }

    user.updated_at = new Date().toISOString();
    saveDatabase();

    res.json({
      message: 'Usuario actualizado correctamente.',
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        estado: user.estado,
        telefono: user.telefono,
      },
    });
  });

  app.patch('/api/users/:id/toggle-status', authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const db = getDatabase();
    const user = db.users.find(u => u.id === req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    if (user.id === req.user?.id) {
      return res.status(400).json({ error: 'No puede desactivar su propia cuenta de usuario.' });
    }

    user.estado = user.estado === 'Activo' ? 'Inactivo' : 'Activo';
    user.updated_at = new Date().toISOString();
    saveDatabase();

    res.json({
      message: `Usuario ${user.estado === 'Activo' ? 'activado' : 'desactivado'} correctamente.`,
      user: {
        id: user.id,
        nombre: user.nombre,
        estado: user.estado,
      },
    });
  });

  // -------------------------------------------------------------
  // CALENDAR & AGENDA ROUTES
  // -------------------------------------------------------------

  app.get('/api/calendar/events', authenticateToken, (req: Request, res: Response) => {
    const filterDate = req.query.date as string;
    const events = GoogleCalendarService.getEvents(filterDate);
    res.json({ events });
  });

  // -------------------------------------------------------------
  // REPORTS & DASHBOARD METRICS
  // -------------------------------------------------------------

  app.get('/api/reports/dashboard', authenticateToken, (req: Request, res: Response) => {
    const db = getDatabase();
    const activeOrders = db.orders.filter(o => !o.eliminado_logico);

    const totalOrders = activeOrders.length;
    const pendientes = activeOrders.filter(o => o.estado === 'Pendiente').length;
    const enPreparacion = activeOrders.filter(o => o.estado === 'En Preparación').length;
    const listos = activeOrders.filter(o => o.estado === 'Listo para Entrega').length;
    const entregados = activeOrders.filter(o => o.estado === 'Entregado').length;
    const cancelados = activeOrders.filter(o => o.estado === 'Cancelado').length;

    const totalIngresos = activeOrders
      .filter(o => o.estado !== 'Cancelado')
      .reduce((sum, o) => sum + o.total, 0);

    const saldoPorCobrar = activeOrders
      .filter(o => o.estado !== 'Cancelado' && o.estado !== 'Entregado')
      .reduce((sum, o) => sum + o.saldo, 0);

    const lowStockComponents = db.components.filter(
      c => c.estado === 'Activo' && c.stock_disponible <= c.stock_minimo
    );

    // Deliveries today and tomorrow
    const todayStr = new Date().toISOString().split('T')[0];
    const upcomingDeliveries = activeOrders
      .filter(o => o.estado !== 'Entregado' && o.estado !== 'Cancelado' && o.fecha_entrega >= todayStr)
      .sort((a, b) => `${a.fecha_entrega} ${a.hora_entrega}`.localeCompare(`${b.fecha_entrega} ${b.hora_entrega}`))
      .slice(0, 5);

    res.json({
      metrics: {
        totalOrders,
        pendientes,
        enPreparacion,
        listos,
        entregados,
        cancelados,
        totalIngresos,
        saldoPorCobrar,
        criticalStockCount: lowStockComponents.length,
      },
      lowStockComponents,
      upcomingDeliveries,
    });
  });

  app.get('/api/reports/analytics', authenticateToken, (req: Request, res: Response) => {
    const db = getDatabase();
    const activeOrders = db.orders.filter(o => !o.eliminado_logico && o.estado !== 'Cancelado');

    // Revenue by delivery type
    const byDeliveryType = {
      tienda: activeOrders.filter(o => o.tipo_entrega === 'Recojo en tienda').reduce((s, o) => s + o.total, 0),
      domicilio: activeOrders.filter(o => o.tipo_entrega === 'Envío a domicilio').reduce((s, o) => s + o.total, 0),
    };

    // Top components sold
    const compUsageMap = new Map<string, { nombre: string; cantidad: number; total: number }>();
    for (const item of db.order_items) {
      const order = db.orders.find(o => o.id === item.pedido_id);
      if (order && !order.eliminado_logico && order.estado !== 'Cancelado') {
        const curr = compUsageMap.get(item.componente_id) || {
          nombre: item.componente_nombre,
          cantidad: 0,
          total: 0,
        };
        curr.cantidad += item.cantidad;
        curr.total += item.subtotal;
        compUsageMap.set(item.componente_id, curr);
      }
    }

    const topComponents = Array.from(compUsageMap.values())
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 6);

    res.json({
      byDeliveryType,
      topComponents,
      recentMovements: db.stock_movements.slice(-10).reverse(),
    });
  });

  // -------------------------------------------------------------
  // VITE MIDDLEWARE SETUP
  // -------------------------------------------------------------

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌺 Floristería Emila API Server running on http://localhost:${PORT}`);
  });
}

startServer();
