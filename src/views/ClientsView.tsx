import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import {
  Users2,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Edit2,
  ShoppingBag,
  Loader2,
  X,
  Check,
  Calendar,
} from 'lucide-react';
import { Client, Order } from '../types.ts';

interface ClientsViewProps {
  onNavigate: (view: string, params?: any) => void;
}

export const ClientsView: React.FC<ClientsViewProps> = ({ onNavigate }) => {
  const { token } = useAuth();
  const { showSuccess, showError, showWarning } = useToast();

  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Create / Edit Client Modal
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');
  const [notas, setNotas] = useState('');

  // Purchase History Modal
  const [historyClient, setHistoryClient] = useState<Client | null>(null);
  const [clientOrders, setClientOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  const fetchClients = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/clients?search=${encodeURIComponent(search)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setClients(json.clients || []);
      }
    } catch (e) {
      console.error('Error fetching clients:', e);
      showError('No se pudieron cargar los clientes.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [search, token]);

  const openCreateModal = () => {
    setIsCreatingNew(true);
    setEditingClient(null);
    setNombre('');
    setTelefono('');
    setEmail('');
    setDireccion('');
    setNotas('');
  };

  const openEditModal = (c: Client) => {
    setEditingClient(c);
    setIsCreatingNew(false);
    setNombre(c.nombre);
    setTelefono(c.telefono);
    setEmail(c.email || '');
    setDireccion(c.direccion || '');
    setNotas(c.notas || '');
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      showWarning('El nombre del cliente es obligatorio.');
      return;
    }
    if (!telefono.trim()) {
      showWarning('El teléfono del cliente es obligatorio.');
      return;
    }

    try {
      setIsSubmitting(true);
      const isNew = !editingClient;
      const url = isNew ? '/api/clients' : `/api/clients/${editingClient.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          telefono: telefono.trim(),
          email: email.trim(),
          direccion: direccion.trim(),
          notas: notas.trim(),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        showError(json.error || 'Error al guardar cliente.');
      } else {
        showSuccess(json.message || (isNew ? 'Cliente registrado correctamente.' : 'Cliente actualizado correctamente.'));
        setEditingClient(null);
        setIsCreatingNew(false);
        fetchClients();
      }
    } catch (err: any) {
      showError(err.message || 'Error de conexión.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openClientOrders = async (c: Client) => {
    setHistoryClient(c);
    try {
      setIsLoadingOrders(true);
      const res = await fetch(`/api/clients/${c.id}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setClientOrders(json.orders || []);
      }
    } catch (e) {
      showError('No se pudieron cargar los pedidos del cliente.');
    } finally {
      setIsLoadingOrders(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users2 className="w-6 h-6 text-[#8E315E]" />
            <h1 className="text-2xl font-extrabold text-[#3A2D33] font-display">
              Directorio de Clientes
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#6D5C64] mt-0.5">
            Registro de contactos, teléfonos de entrega e historial de pedidos florales
          </p>
        </div>

        <button
          id="btn-create-client"
          onClick={openCreateModal}
          className="bg-[#8E315E] hover:bg-[#7A294F] text-white font-semibold py-2.5 px-4 rounded-xl shadow-md shadow-[#8E315E]/15 flex items-center justify-center gap-2 text-sm transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Nuevo Cliente</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-[#FBDAE3] p-4 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6D5C64] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-clients-search"
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre, teléfono o correo electrónico..."
            className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/40 text-[#3A2D33]"
          />
        </div>
      </div>

      {/* Clients Cards / Table */}
      <div className="bg-white rounded-2xl border border-[#FBDAE3] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-[#8E315E] mb-2" />
            <p className="text-xs text-[#6D5C64]">Cargando clientes...</p>
          </div>
        ) : clients.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Users2 className="w-12 h-12 text-[#FBDAE3] mx-auto mb-3" />
            <h3 className="text-base font-bold text-[#3A2D33]">No se encontraron clientes</h3>
            <p className="text-xs text-[#6D5C64] mt-1">
              Registre a su primer cliente o ajuste el término de búsqueda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FFF7FA] border-b border-[#FBDAE3] text-[#6D5C64] font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Nombre</th>
                  <th className="py-3 px-4">Teléfono</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Dirección Habitual</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FBDAE3]/50 text-[#3A2D33]">
                {clients.map(client => (
                  <tr key={client.id} className="hover:bg-[#FFF7FA]/60 transition-colors">
                    {/* Name */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#3A2D33]">{client.nombre}</div>
                      {client.notas && (
                        <div className="text-[10px] text-[#6D5C64] italic truncate max-w-xs">
                          {client.notas}
                        </div>
                      )}
                    </td>

                    {/* Phone */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Phone className="w-3.5 h-3.5 text-[#65733D]" />
                        <span>{client.telefono}</span>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-3.5 px-4 text-[#6D5C64]">
                      {client.email ? (
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#8E315E]" />
                          <span>{client.email}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>

                    {/* Address */}
                    <td className="py-3.5 px-4 text-[#6D5C64]">
                      {client.direccion ? (
                        <div className="flex items-start gap-1.5 max-w-xs truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#8E315E] shrink-0 mt-0.5" />
                          <span className="truncate">{client.direccion}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          id={`btn-orders-client-${client.id}`}
                          onClick={() => openClientOrders(client)}
                          title="Ver historial de pedidos"
                          className="p-1.5 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#8E315E] transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>

                        <button
                          id={`btn-edit-client-${client.id}`}
                          onClick={() => openEditModal(client)}
                          title="Editar datos del cliente"
                          className="p-1.5 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#65733D] transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT CLIENT MODAL */}
      {(isCreatingNew || !!editingClient) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#3A2D33]/40 backdrop-blur-xs"
            onClick={() => {
              setIsCreatingNew(false);
              setEditingClient(null);
            }}
          />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#FBDAE3] z-10 space-y-4">
            <div className="flex items-center justify-between border-b border-[#FBDAE3]/50 pb-3">
              <h3 className="text-lg font-bold text-[#3A2D33] font-display">
                {isCreatingNew ? 'Registrar Nuevo Cliente' : `Editar: ${editingClient?.nombre}`}
              </h3>
              <button
                onClick={() => {
                  setIsCreatingNew(false);
                  setEditingClient(null);
                }}
                className="p-1 rounded-lg text-[#6D5C64] hover:bg-[#FFF7FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Nombre Completo *</label>
                <input
                  id="input-client-form-name"
                  type="text"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  placeholder="Ej: Gabriela Mendoza"
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Teléfono Móvil *</label>
                <input
                  id="input-client-form-phone"
                  type="text"
                  value={telefono}
                  onChange={e => setTelefono(e.target.value)}
                  placeholder="Ej: +52 55 1234 5678"
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Correo Electrónico (Opcional)</label>
                <input
                  id="input-client-form-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Dirección Habitual de Entrega</label>
                <input
                  id="input-client-form-address"
                  type="text"
                  value={direccion}
                  onChange={e => setDireccion(e.target.value)}
                  placeholder="Calle, No., Colonia, Referencias..."
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Notas o Preferencias</label>
                <textarea
                  id="input-client-form-notes"
                  rows={2}
                  value={notas}
                  onChange={e => setNotas(e.target.value)}
                  placeholder="Ej: Prefiere flores blancas, cliente frecuente..."
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FBDAE3]/50">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingNew(false);
                    setEditingClient(null);
                  }}
                  className="px-4 py-2 rounded-xl border text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#8E315E] hover:bg-[#7A294F] text-white text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Guardar</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CLIENT ORDERS HISTORY MODAL */}
      {historyClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#3A2D33]/40 backdrop-blur-xs"
            onClick={() => setHistoryClient(null)}
          />
          <div className="relative bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-[#FBDAE3] z-10 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#FBDAE3]/50 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#3A2D33] font-display">
                  Historial de Pedidos
                </h3>
                <p className="text-xs text-[#6D5C64]">Cliente: {historyClient.nombre}</p>
              </div>
              <button
                onClick={() => setHistoryClient(null)}
                className="p-1 rounded-lg text-[#6D5C64] hover:bg-[#FFF7FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {isLoadingOrders ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-[#8E315E]" />
                </div>
              ) : clientOrders.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#6D5C64]">
                  Este cliente aún no registra pedidos en el sistema.
                </div>
              ) : (
                <div className="divide-y divide-[#FBDAE3]/50">
                  {clientOrders.map(order => (
                    <div
                      key={order.id}
                      onClick={() => {
                        setHistoryClient(null);
                        onNavigate('order-detail', { orderId: order.id });
                      }}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-[#FFF7FA] px-2 rounded-xl cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-[#8E315E]">
                            {order.codigo}
                          </span>
                          <StatusBadge status={order.estado} />
                        </div>
                        <div className="text-[11px] text-[#6D5C64] mt-1 flex items-center gap-2">
                          <span>📅 Entrega: {order.fecha_entrega} ({order.hora_entrega})</span>
                          <span>•</span>
                          <span>{order.tipo_entrega}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-bold text-[#3A2D33]">${order.total.toFixed(2)}</div>
                        <div className="text-[10px] text-[#6D5C64]">
                          Saldo: ${order.saldo.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#FBDAE3]/50 text-right">
              <button
                onClick={() => setHistoryClient(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-[#3A2D33]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
