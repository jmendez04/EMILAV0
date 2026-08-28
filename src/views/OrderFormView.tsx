import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import {
  ShoppingBag,
  Plus,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  FileText,
  DollarSign,
  AlertCircle,
  Save,
  ArrowLeft,
  UserPlus,
  Loader2,
  Check,
} from 'lucide-react';
import { Client, ComponentItem, DeliveryType, PaymentMethod, Order } from '../types.ts';

interface OrderFormViewProps {
  orderId?: string; // If editing
  onNavigate: (view: string, params?: any) => void;
}

interface FormItem {
  componente_id: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  availableStock?: number;
  unit?: string;
  name?: string;
}

export const OrderFormView: React.FC<OrderFormViewProps> = ({ orderId, onNavigate }) => {
  const { token } = useAuth();
  const { showSuccess, showError, showWarning } = useToast();

  const isEditing = !!orderId;

  // Catalog Data
  const [clients, setClients] = useState<Client[]>([]);
  const [componentsCatalog, setComponentsCatalog] = useState<ComponentItem[]>([]);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientNombre, setClientNombre] = useState('');
  const [clientTelefono, setClientTelefono] = useState('');
  const [clientEmail, setClientEmail] = useState('');

  // Quick Client Creation Modal State
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientAddress, setNewClientAddress] = useState('');
  const [isCreatingClient, setIsCreatingClient] = useState(false);

  // Delivery & Notes
  const [fechaEntrega, setFechaEntrega] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [horaEntrega, setHoraEntrega] = useState('10:00');
  const [tipoEntrega, setTipoEntrega] = useState<DeliveryType>('Recojo en tienda');
  const [direccionEntrega, setDireccionEntrega] = useState('');
  const [dedicatoria, setDedicatoria] = useState('');
  const [notas, setNotas] = useState('');

  // Financials
  const [anticipo, setAnticipo] = useState<number>(0);
  const [metodoPago, setMetodoPago] = useState<PaymentMethod>('Efectivo');

  // Line items
  const [items, setItems] = useState<FormItem[]>([]);
  const [existingOrderCode, setExistingOrderCode] = useState('');

  // Fetch Clients and Components
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingInitial(true);
        const [resClients, resComps] = await Promise.all([
          fetch('/api/clients', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/components', { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        const clientsData = await resClients.json();
        const compsData = await resComps.json();

        setClients(clientsData.clients || []);
        setComponentsCatalog(compsData.components || []);

        if (isEditing && orderId) {
          const resOrder = await fetch(`/api/orders/${orderId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (resOrder.ok) {
            const orderJson = await resOrder.json();
            const order: Order = orderJson.order;

            setExistingOrderCode(order.codigo);
            setSelectedClientId(order.cliente_id);
            setClientNombre(order.cliente_nombre);
            setClientTelefono(order.cliente_telefono);
            setClientEmail(order.cliente_email || '');
            setFechaEntrega(order.fecha_entrega);
            setHoraEntrega(order.hora_entrega);
            setTipoEntrega(order.tipo_entrega);
            setDireccionEntrega(order.direccion_entrega || '');
            setDedicatoria(order.dedicatoria || '');
            setNotas(order.notas || '');
            setAnticipo(order.anticipo);
            setMetodoPago(order.metodo_pago);

            if (order.detalles && order.detalles.length > 0) {
              const loadedItems: FormItem[] = order.detalles.map(d => {
                const c = (compsData.components || []).find((comp: any) => comp.id === d.componente_id);
                return {
                  componente_id: d.componente_id,
                  cantidad: d.cantidad,
                  precio_unitario: d.precio_unitario,
                  subtotal: d.subtotal,
                  availableStock: c ? c.stock_disponible : 0,
                  unit: c ? c.unidad_medida : 'uds',
                  name: d.componente_nombre || c?.nombre,
                };
              });
              setItems(loadedItems);
            }
          }
        } else {
          // Pre-populate with 1 empty item if new
          if (compsData.components && compsData.components.length > 0) {
            const firstComp = compsData.components[0];
            setItems([
              {
                componente_id: firstComp.id,
                cantidad: 1,
                precio_unitario: firstComp.precio,
                subtotal: firstComp.precio,
                availableStock: firstComp.stock_disponible,
                unit: firstComp.unidad_medida,
                name: firstComp.nombre,
              },
            ]);
          }
        }
      } catch (e) {
        console.error('Error fetching data for order form:', e);
        showError('No se pudieron cargar los datos del formulario.');
      } finally {
        setIsLoadingInitial(false);
      }
    };

    fetchData();
  }, [token, isEditing, orderId]);

  // Client Selection Change
  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setClientNombre(client.nombre);
      setClientTelefono(client.telefono);
      setClientEmail(client.email || '');
      if (client.direccion && !direccionEntrega) {
        setDireccionEntrega(client.direccion);
      }
    }
  };

  // Quick Client Creation
  const handleCreateQuickClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim()) {
      showWarning('Ingrese el nombre del cliente.');
      return;
    }
    if (!newClientPhone.trim()) {
      showWarning('Ingrese el teléfono del cliente.');
      return;
    }

    try {
      setIsCreatingClient(true);
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: newClientName.trim(),
          telefono: newClientPhone.trim(),
          email: newClientEmail.trim(),
          direccion: newClientAddress.trim(),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        showError(json.error || 'Error al registrar cliente.');
      } else {
        showSuccess('Cliente registrado correctamente.');
        const createdClient: Client = json.client;
        setClients(prev => [...prev, createdClient]);
        setSelectedClientId(createdClient.id);
        setClientNombre(createdClient.nombre);
        setClientTelefono(createdClient.telefono);
        setClientEmail(createdClient.email || '');
        if (createdClient.direccion) {
          setDireccionEntrega(createdClient.direccion);
        }
        setShowNewClientModal(false);
        setNewClientName('');
        setNewClientPhone('');
        setNewClientEmail('');
        setNewClientAddress('');
      }
    } catch (err: any) {
      showError(err.message || 'Error al crear cliente.');
    } finally {
      setIsCreatingClient(false);
    }
  };

  // Line Items Manipulation
  const handleAddItem = () => {
    if (componentsCatalog.length === 0) return;
    const first = componentsCatalog[0];
    setItems(prev => [
      ...prev,
      {
        componente_id: first.id,
        cantidad: 1,
        precio_unitario: first.precio,
        subtotal: first.precio,
        availableStock: first.stock_disponible,
        unit: first.unidad_medida,
        name: first.nombre,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      showWarning('El pedido debe tener al menos un componente floral.');
      return;
    }
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleItemComponentChange = (index: number, compId: string) => {
    const comp = componentsCatalog.find(c => c.id === compId);
    if (!comp) return;

    setItems(prev => {
      const updated = [...prev];
      const qty = updated[index].cantidad || 1;
      updated[index] = {
        componente_id: comp.id,
        cantidad: qty,
        precio_unitario: comp.precio,
        subtotal: Number((qty * comp.precio).toFixed(2)),
        availableStock: comp.stock_disponible,
        unit: comp.unidad_medida,
        name: comp.nombre,
      };
      return updated;
    });
  };

  const handleItemQtyChange = (index: number, newQty: number) => {
    const safeQty = Math.max(1, Math.floor(newQty || 1));
    setItems(prev => {
      const updated = [...prev];
      const item = updated[index];
      item.cantidad = safeQty;
      item.subtotal = Number((safeQty * item.precio_unitario).toFixed(2));
      return updated;
    });
  };

  const handleItemPriceChange = (index: number, newPrice: number) => {
    const safePrice = Math.max(0, Number(newPrice) || 0);
    setItems(prev => {
      const updated = [...prev];
      const item = updated[index];
      item.precio_unitario = safePrice;
      item.subtotal = Number((item.cantidad * safePrice).toFixed(2));
      return updated;
    });
  };

  // Calculations
  const calculatedTotal = Number(
    items.reduce((acc, curr) => acc + (curr.subtotal || 0), 0).toFixed(2)
  );

  const calculatedSaldo = Math.max(0, Number((calculatedTotal - (anticipo || 0)).toFixed(2)));

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedClientId) {
      showWarning('Por favor seleccione o registre un cliente para el pedido.');
      return;
    }
    if (!fechaEntrega) {
      showWarning('La fecha de entrega es obligatoria.');
      return;
    }
    if (!horaEntrega) {
      showWarning('La hora de entrega es obligatoria.');
      return;
    }
    if (tipoEntrega === 'Envío a domicilio' && !direccionEntrega.trim()) {
      showWarning('Para envíos a domicilio, ingrese la dirección de entrega.');
      return;
    }
    if (items.length === 0) {
      showWarning('Debe agregar al menos un componente al pedido.');
      return;
    }

    if (anticipo > calculatedTotal) {
      showWarning('El anticipo no puede ser mayor que el total del pedido.');
      return;
    }

    // Build payload
    const payload = {
      cliente_id: selectedClientId,
      cliente_nombre: clientNombre,
      cliente_telefono: clientTelefono,
      cliente_email: clientEmail,
      fecha_entrega: fechaEntrega,
      hora_entrega: horaEntrega,
      tipo_entrega: tipoEntrega,
      direccion_entrega: direccionEntrega.trim(),
      dedicatoria: dedicatoria.trim(),
      notas: notas.trim(),
      anticipo: Number(anticipo) || 0,
      metodo_pago: metodoPago,
      items: items.map(it => ({
        componente_id: it.componente_id,
        cantidad: it.cantidad,
        precio_unitario: it.precio_unitario,
      })),
    };

    try {
      setIsSubmitting(true);
      const url = isEditing ? `/api/orders/${orderId}` : '/api/orders';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        showError(json.error || 'Error al guardar el pedido.');
      } else {
        showSuccess(json.message || (isEditing ? 'Pedido actualizado correctamente.' : 'Pedido guardado correctamente.'));
        onNavigate('orders');
      }
    } catch (err: any) {
      showError(err.message || 'Error de comunicación con el servidor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingInitial) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#8E315E] mb-3" />
        <p className="text-sm font-medium text-[#6D5C64]">Preparando formulario de pedido...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar with Back Button */}
      <div className="flex items-center justify-between">
        <button
          id="btn-back-to-orders"
          onClick={() => onNavigate('orders')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#6D5C64] hover:text-[#8E315E] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al listado</span>
        </button>

        <div className="text-right">
          <span className="text-xs font-semibold text-[#6D5C64]">
            {isEditing ? `Modificando ${existingOrderCode}` : 'Nuevo Registro'}
          </span>
        </div>
      </div>

      {/* Main Form Card */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#FBDAE3] p-6 shadow-xs space-y-6">
          <div className="border-b border-[#FBDAE3]/50 pb-4">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#3A2D33] font-display">
              {isEditing ? `Editar Pedido ${existingOrderCode}` : 'Crear Nuevo Pedido Floral'}
            </h1>
            <p className="text-xs text-[#6D5C64] mt-1">
              Seleccione el cliente, programe la fecha/hora de entrega y añada las flores o elementos requeridos.
            </p>
          </div>

          {/* Section 1: Cliente */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#8E315E]">
                1. Información del Cliente
              </h2>
              <button
                type="button"
                id="btn-open-quick-client-modal"
                onClick={() => setShowNewClientModal(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8E315E] bg-[#FBDAE3]/40 hover:bg-[#FBDAE3] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Registrar Nuevo Cliente</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Seleccionar Cliente <span className="text-[#9B2C2C]">*</span>
                </label>
                <select
                  id="select-order-client"
                  value={selectedClientId}
                  onChange={e => handleClientChange(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/50 text-[#3A2D33] font-medium"
                  required
                >
                  <option value="">-- Seleccione un cliente --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.telefono})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Teléfono de Contacto
                </label>
                <input
                  id="input-order-client-phone"
                  type="text"
                  value={clientTelefono}
                  onChange={e => setClientTelefono(e.target.value)}
                  placeholder="Ej: +52 55 1234 5678"
                  className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/50 text-[#3A2D33]"
                  required
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Correo Electrónico (Opcional)
                </label>
                <input
                  id="input-order-client-email"
                  type="email"
                  value={clientEmail}
                  onChange={e => setClientEmail(e.target.value)}
                  placeholder="cliente@correo.com"
                  className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/50 text-[#3A2D33]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Programación de Entrega */}
          <div className="space-y-4 pt-4 border-t border-[#FBDAE3]/50">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#8E315E]">
              2. Entrega y Dedicatoria
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Fecha de Entrega <span className="text-[#9B2C2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="input-order-delivery-date"
                    type="date"
                    value={fechaEntrega}
                    onChange={e => setFechaEntrega(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/50 text-[#3A2D33] font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Hora de Entrega <span className="text-[#9B2C2C]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="input-order-delivery-time"
                    type="time"
                    value={horaEntrega}
                    onChange={e => setHoraEntrega(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/50 text-[#3A2D33] font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Modalidad de Entrega
                </label>
                <select
                  id="select-order-delivery-type"
                  value={tipoEntrega}
                  onChange={e => setTipoEntrega(e.target.value as DeliveryType)}
                  className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/50 text-[#3A2D33] font-medium"
                >
                  <option value="Recojo en tienda">Recojo en tienda</option>
                  <option value="Envío a domicilio">Envío a domicilio</option>
                </select>
              </div>
            </div>

            {tipoEntrega === 'Envío a domicilio' && (
              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Dirección Completa de Destino <span className="text-[#9B2C2C]">*</span>
                </label>
                <input
                  id="input-order-delivery-address"
                  type="text"
                  value={direccionEntrega}
                  onChange={e => setDireccionEntrega(e.target.value)}
                  placeholder="Calle, Número, Colonia, Referencias de entrega..."
                  className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/50 text-[#3A2D33]"
                  required={tipoEntrega === 'Envío a domicilio'}
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Mensaje para Tarjeta / Dedicatoria (Opcional)
                </label>
                <textarea
                  id="input-order-dedication"
                  value={dedicatoria}
                  onChange={e => setDedicatoria(e.target.value)}
                  placeholder="Texto que irá en la tarjeta de dedicatoria del arreglo..."
                  rows={2}
                  className="w-full text-xs sm:text-sm p-3 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/50 text-[#3A2D33] placeholder:text-[#6D5C64]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Notas Internas de Taller / Confección (Opcional)
                </label>
                <textarea
                  id="input-order-workshop-notes"
                  value={notas}
                  onChange={e => setNotas(e.target.value)}
                  placeholder="Indicaciones para el florista: colores de listón, estilo de follaje..."
                  rows={2}
                  className="w-full text-xs sm:text-sm p-3 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/50 text-[#3A2D33] placeholder:text-[#6D5C64]/40"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Componentes Florales y Receta */}
          <div className="space-y-4 pt-4 border-t border-[#FBDAE3]/50">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#8E315E]">
                  3. Componentes y Materiales
                </h2>
                <p className="text-[11px] text-[#6D5C64]">
                  Las cantidades seleccionadas se descontarán del stock automáticamente al guardar el pedido.
                </p>
              </div>

              <button
                type="button"
                id="btn-add-order-component-row"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8E315E] bg-[#FBDAE3]/40 hover:bg-[#FBDAE3] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Agregar componente</span>
              </button>
            </div>

            {/* Component Items Rows */}
            <div className="space-y-3">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-[#FBDAE3] bg-[#FFF7FA]/30 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  {/* Select Component (6 cols) */}
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-bold text-[#6D5C64] mb-1">
                      Flor / Elemento
                    </label>
                    <select
                      id={`select-component-row-${idx}`}
                      value={item.componente_id}
                      onChange={e => handleItemComponentChange(idx, e.target.value)}
                      className="w-full text-xs sm:text-sm px-2.5 py-2 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-white text-[#3A2D33] font-medium"
                    >
                      {componentsCatalog.map(comp => (
                        <option key={comp.id} value={comp.id}>
                          {comp.nombre} ({comp.stock_disponible} {comp.unidad_medida} disp.) - ${comp.precio.toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity (2 cols) */}
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[#6D5C64] mb-1">
                      Cantidad ({item.unit || 'uds'})
                    </label>
                    <input
                      id={`input-qty-row-${idx}`}
                      type="number"
                      min={1}
                      value={item.cantidad}
                      onChange={e => handleItemQtyChange(idx, parseInt(e.target.value))}
                      className="w-full text-xs sm:text-sm px-2.5 py-2 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-white text-[#3A2D33] font-semibold text-center"
                    />
                  </div>

                  {/* Unit Price (2 cols) */}
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[#6D5C64] mb-1">
                      Precio Unit. ($)
                    </label>
                    <input
                      id={`input-price-row-${idx}`}
                      type="number"
                      step="0.5"
                      min={0}
                      value={item.precio_unitario}
                      onChange={e => handleItemPriceChange(idx, parseFloat(e.target.value))}
                      className="w-full text-xs sm:text-sm px-2.5 py-2 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-white text-[#3A2D33] text-center"
                    />
                  </div>

                  {/* Subtotal & Delete (2 cols) */}
                  <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-2 pt-1 sm:pt-0">
                    <div className="text-right">
                      <div className="text-[10px] text-[#6D5C64] font-bold uppercase">Subtotal</div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#8E315E]">
                        ${item.subtotal.toFixed(2)}
                      </div>
                    </div>

                    <button
                      type="button"
                      id={`btn-remove-component-row-${idx}`}
                      onClick={() => handleRemoveItem(idx)}
                      disabled={items.length <= 1}
                      title="Eliminar fila"
                      className="p-2 rounded-lg text-[#9B2C2C] hover:bg-[#9B2C2C]/10 border border-[#9B2C2C]/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Totales y Cobro */}
          <div className="pt-4 border-t border-[#FBDAE3]/50 bg-[#FFF7FA]/50 p-4 rounded-xl space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#8E315E]">
              4. Resumen Financiero y Pago
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Payment Method */}
              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Método de Pago
                </label>
                <select
                  id="select-order-payment-method"
                  value={metodoPago}
                  onChange={e => setMetodoPago(e.target.value as PaymentMethod)}
                  className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-white text-[#3A2D33] font-medium"
                >
                  <option value="Efectivo">Efectivo</option>
                  <option value="Transferencia Bancaria">Transferencia Bancaria</option>
                  <option value="Tarjeta">Tarjeta de Débito/Crédito</option>
                </select>
              </div>

              {/* Anticipo */}
              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  Anticipo / Abono Inicial ($)
                </label>
                <input
                  id="input-order-anticipo"
                  type="number"
                  step="0.5"
                  min={0}
                  max={calculatedTotal}
                  value={anticipo}
                  onChange={e => setAnticipo(Number(e.target.value) || 0)}
                  className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-white text-[#3A2D33] font-bold"
                />
              </div>

              {/* Balance & Total Summary */}
              <div className="bg-white p-3 rounded-xl border border-[#FBDAE3] flex flex-col justify-center text-right">
                <div className="flex items-center justify-between text-xs text-[#6D5C64]">
                  <span>Total Pedido:</span>
                  <span className="text-base font-extrabold text-[#3A2D33]">
                    ${calculatedTotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs mt-1">
                  <span className="text-[#6D5C64]">Saldo Pendiente:</span>
                  <span
                    className={`font-bold ${
                      calculatedSaldo > 0 ? 'text-[#9B2C2C]' : 'text-[#65733D]'
                    }`}
                  >
                    ${calculatedSaldo.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#FBDAE3]/50">
            <button
              type="button"
              id="btn-cancel-order-form"
              onClick={() => onNavigate('orders')}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-[#6D5C64] hover:bg-gray-50 text-sm font-semibold transition-colors"
            >
              Cancelar
            </button>

            <button
              type="submit"
              id="btn-save-order-form"
              disabled={isSubmitting}
              className="bg-[#8E315E] hover:bg-[#7A294F] text-white font-bold px-6 py-2.5 rounded-xl shadow-md shadow-[#8E315E]/20 flex items-center gap-2 text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Procesando transacción...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isEditing ? 'Actualizar Pedido' : 'Confirmar y Guardar Pedido'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Quick New Client Modal */}
      {showNewClientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#3A2D33]/40 backdrop-blur-xs"
            onClick={() => setShowNewClientModal(false)}
          />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#FBDAE3] z-10 space-y-4">
            <h3 className="text-lg font-bold text-[#3A2D33] font-display">
              Registrar Nuevo Cliente
            </h3>
            <form onSubmit={handleCreateQuickClient} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Nombre Completo *</label>
                <input
                  id="input-quick-client-name"
                  type="text"
                  value={newClientName}
                  onChange={e => setNewClientName(e.target.value)}
                  placeholder="Ej: Laura Morales"
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Teléfono *</label>
                <input
                  id="input-quick-client-phone"
                  type="text"
                  value={newClientPhone}
                  onChange={e => setNewClientPhone(e.target.value)}
                  placeholder="Ej: +52 55 9876 5432"
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Email (Opcional)</label>
                <input
                  id="input-quick-client-email"
                  type="email"
                  value={newClientEmail}
                  onChange={e => setNewClientEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Dirección Habitual (Opcional)</label>
                <input
                  id="input-quick-client-address"
                  type="text"
                  value={newClientAddress}
                  onChange={e => setNewClientAddress(e.target.value)}
                  placeholder="Calle, No., Colonia..."
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNewClientModal(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isCreatingClient}
                  className="px-4 py-2 rounded-xl bg-[#8E315E] text-white text-xs font-bold shadow-sm"
                >
                  {isCreatingClient ? 'Guardando...' : 'Guardar y Seleccionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
