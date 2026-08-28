import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { ConfirmModal } from '../components/ConfirmModal.tsx';
import {
  UserCog,
  Plus,
  Search,
  Shield,
  UserCheck,
  Edit2,
  Power,
  Loader2,
  X,
  Check,
  Lock,
} from 'lucide-react';
import { UserProfile, UserRole } from '../types.ts';

export const UsersView: React.FC = () => {
  const { token, user: currentUser } = useAuth();
  const { showSuccess, showError, showWarning } = useToast();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Create / Edit Modal
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<UserRole>('Colaborador');
  const [telefono, setTelefono] = useState('');

  // Toggle Status Modal State
  const [userToToggle, setUserToToggle] = useState<UserProfile | null>(null);
  const [isToggling, setIsToggling] = useState(false);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/users?search=${encodeURIComponent(search)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setUsers(json.users || []);
      }
    } catch (e) {
      console.error('Error fetching users:', e);
      showError('No se pudieron cargar los usuarios.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, token]);

  const openCreateModal = () => {
    setIsCreatingNew(true);
    setEditingUser(null);
    setNombre('');
    setEmail('');
    setPassword('');
    setRol('Colaborador');
    setTelefono('');
  };

  const openEditModal = (u: UserProfile) => {
    setEditingUser(u);
    setIsCreatingNew(false);
    setNombre(u.nombre);
    setEmail(u.email);
    setPassword(''); // blank means keep existing
    setRol(u.rol);
    setTelefono(u.telefono || '');
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      showWarning('El nombre es obligatorio.');
      return;
    }
    if (!email.trim()) {
      showWarning('El correo electrónico es obligatorio.');
      return;
    }
    if (isCreatingNew && (!password || password.length < 6)) {
      showWarning('La contraseña inicial debe tener al menos 6 caracteres.');
      return;
    }

    try {
      setIsSubmitting(true);
      const isNew = !editingUser;
      const url = isNew ? '/api/users' : `/api/users/${editingUser.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const payload: any = {
        nombre: nombre.trim(),
        email: email.trim().toLowerCase(),
        rol,
        telefono: telefono.trim(),
      };

      if (password) {
        payload.password = password;
      }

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
        showError(json.error || 'Error al guardar el usuario.');
      } else {
        showSuccess(json.message || (isNew ? 'Usuario registrado correctamente.' : 'Usuario actualizado correctamente.'));
        setEditingUser(null);
        setIsCreatingNew(false);
        fetchUsers();
      }
    } catch (err: any) {
      showError(err.message || 'Error de conexión.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!userToToggle) return;
    try {
      setIsToggling(true);
      const res = await fetch(`/api/users/${userToToggle.id}/toggle-status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok) {
        showError(json.error || 'Error al cambiar estado.');
      } else {
        showSuccess(json.message || 'Estado de usuario actualizado.');
        setUserToToggle(null);
        fetchUsers();
      }
    } catch (err: any) {
      showError(err.message || 'Error de conexión.');
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <UserCog className="w-6 h-6 text-[#8E315E]" />
            <h1 className="text-2xl font-extrabold text-[#3A2D33] font-display">
              Usuarios y Roles
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#6D5C64] mt-0.5">
            Administración de cuentas, perfiles de acceso y permisos del personal
          </p>
        </div>

        <button
          id="btn-create-user"
          onClick={openCreateModal}
          className="bg-[#8E315E] hover:bg-[#7A294F] text-white font-semibold py-2.5 px-4 rounded-xl shadow-md shadow-[#8E315E]/15 flex items-center justify-center gap-2 text-sm transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Nuevo Usuario</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-[#FBDAE3] p-4 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6D5C64] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-users-search"
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo electrónico o rol..."
            className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 rounded-xl border border-[#FBDAE3] focus:border-[#8E315E] outline-none bg-[#FFF7FA]/40 text-[#3A2D33]"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-[#FBDAE3] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-[#8E315E] mb-2" />
            <p className="text-xs text-[#6D5C64]">Cargando usuarios...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#FFF7FA] border-b border-[#FBDAE3] text-[#6D5C64] font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Nombre y Correo</th>
                  <th className="py-3 px-4">Rol</th>
                  <th className="py-3 px-4">Teléfono</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FBDAE3]/50 text-[#3A2D33]">
                {users.map(u => {
                  const isSelf = u.id === currentUser?.id;
                  const isActive = u.estado === 'Activo';

                  return (
                    <tr key={u.id} className="hover:bg-[#FFF7FA]/60 transition-colors">
                      {/* Name & Email */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#3A2D33] flex items-center gap-1.5">
                          <span>{u.nombre}</span>
                          {isSelf && (
                            <span className="text-[10px] bg-[#FBDAE3] text-[#8E315E] font-bold px-1.5 py-0.5 rounded">
                              Tú
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#6D5C64]">{u.email}</div>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4">
                        {u.rol === 'Administrador' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#FBDAE3] text-[#8E315E] border border-[#FAB2D7]">
                            <Shield className="w-3 h-3" />
                            <span>Administrador</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#65733D]/10 text-[#65733D] border border-[#65733D]/20">
                            <UserCheck className="w-3 h-3" />
                            <span>Colaborador</span>
                          </span>
                        )}
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 text-[#6D5C64]">
                        {u.telefono || '-'}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            isActive
                              ? 'bg-[#65733D]/10 text-[#65733D]'
                              : 'bg-[#9B2C2C]/10 text-[#9B2C2C]'
                          }`}
                        >
                          {u.estado}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            id={`btn-edit-user-${u.id}`}
                            onClick={() => openEditModal(u)}
                            title="Editar usuario"
                            className="p-1.5 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#8E315E] transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {!isSelf && (
                            <button
                              id={`btn-toggle-user-${u.id}`}
                              onClick={() => setUserToToggle(u)}
                              title={isActive ? 'Desactivar acceso' : 'Activar acceso'}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                isActive
                                  ? 'border-[#9B2C2C]/30 text-[#9B2C2C] hover:bg-[#9B2C2C]/10'
                                  : 'border-[#65733D]/30 text-[#65733D] hover:bg-[#65733D]/10'
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT USER MODAL */}
      {(isCreatingNew || !!editingUser) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#3A2D33]/40 backdrop-blur-xs"
            onClick={() => {
              setIsCreatingNew(false);
              setEditingUser(null);
            }}
          />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#FBDAE3] z-10 space-y-4">
            <div className="flex items-center justify-between border-b border-[#FBDAE3]/50 pb-3">
              <h3 className="text-lg font-bold text-[#3A2D33] font-display">
                {isCreatingNew ? 'Registrar Nuevo Usuario' : `Editar: ${editingUser?.nombre}`}
              </h3>
              <button
                onClick={() => {
                  setIsCreatingNew(false);
                  setEditingUser(null);
                }}
                className="p-1 rounded-lg text-[#6D5C64] hover:bg-[#FFF7FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Nombre Completo *</label>
                <input
                  id="input-user-form-name"
                  type="text"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  placeholder="Ej: Rodrigo Ruiz"
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">Correo Electrónico *</label>
                <input
                  id="input-user-form-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="usuario@emila.com"
                  className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#3A2D33] mb-1">Rol de Acceso *</label>
                  <select
                    id="select-user-form-role"
                    value={rol}
                    onChange={e => setRol(e.target.value as UserRole)}
                    className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none bg-white font-medium"
                  >
                    <option value="Colaborador">Colaborador</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3A2D33] mb-1">Teléfono</label>
                  <input
                    id="input-user-form-phone"
                    type="text"
                    value={telefono}
                    onChange={e => setTelefono(e.target.value)}
                    placeholder="Ej: +52 55 1234 5678"
                    className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3A2D33] mb-1">
                  {isCreatingNew ? 'Contraseña Inicial *' : 'Cambiar Contraseña (opcional)'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6D5C64] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="input-user-form-password"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={isCreatingNew ? 'Mínimo 6 caracteres' : 'Dejar en blanco para mantener actual'}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                    required={isCreatingNew}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#FBDAE3]/50">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingNew(false);
                    setEditingUser(null);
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

      {/* TOGGLE STATUS CONFIRM MODAL */}
      <ConfirmModal
        isOpen={!!userToToggle}
        title={userToToggle?.estado === 'Activo' ? 'Desactivar Cuenta de Usuario' : 'Reactivar Cuenta de Usuario'}
        description={
          userToToggle?.estado === 'Activo'
            ? `¿Desea desactivar el acceso para ${userToToggle?.nombre}? El usuario ya no podrá iniciar sesión.`
            : `¿Desea reactivar la cuenta de ${userToToggle?.nombre}?`
        }
        confirmText={userToToggle?.estado === 'Activo' ? 'Sí, Desactivar' : 'Sí, Reactivar'}
        variant={userToToggle?.estado === 'Activo' ? 'danger' : 'primary'}
        isLoading={isToggling}
        onConfirm={handleToggleStatus}
        onClose={() => setUserToToggle(null)}
      />
    </div>
  );
};
