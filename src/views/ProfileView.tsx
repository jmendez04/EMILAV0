import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import {
  User,
  Shield,
  UserCheck,
  Mail,
  Phone,
  Lock,
  Calendar,
  Save,
  KeyRound,
  Loader2,
  Check,
} from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { user, token, updateUser } = useAuth();
  const { showSuccess, showError, showWarning } = useToast();

  // Profile Edit State
  const [nombre, setNombre] = useState(user?.nombre || '');
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      showWarning('El nombre no puede estar vacío.');
      return;
    }

    try {
      setIsUpdatingProfile(true);
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nombre: nombre.trim(), telefono: telefono.trim() }),
      });

      const json = await res.json();
      if (!res.ok) {
        showError(json.error || 'Error al actualizar perfil.');
      } else {
        showSuccess('Perfil actualizado correctamente.');
        updateUser(json.user);
      }
    } catch (err: any) {
      showError(err.message || 'Error de conexión.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      showWarning('Ingrese su contraseña actual.');
      return;
    }
    if (newPassword.length < 6) {
      showWarning('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showWarning('Las nuevas contraseñas no coinciden.');
      return;
    }

    try {
      setIsUpdatingPassword(true);
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const json = await res.json();
      if (!res.ok) {
        showError(json.error || 'Error al cambiar contraseña.');
      } else {
        showSuccess('Contraseña cambiada exitosamente.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      showError(err.message || 'Error de conexión.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <User className="w-6 h-6 text-[#8E315E]" />
          <h1 className="text-2xl font-extrabold text-[#3A2D33] font-display">
            Mi Perfil de Usuario
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-[#6D5C64] mt-0.5">
          Gestione su información personal y credenciales de seguridad
        </p>
      </div>

      {/* Profile Overview Card */}
      <div className="bg-white rounded-2xl border border-[#FBDAE3] p-6 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#8E315E] to-[#7A294F] text-white flex items-center justify-center font-bold text-3xl shadow-md shadow-[#8E315E]/20 shrink-0">
          {user.nombre.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 text-center sm:text-left space-y-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h2 className="text-xl font-bold text-[#3A2D33] font-display">{user.nombre}</h2>
            {user.rol === 'Administrador' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FBDAE3] text-[#8E315E] w-fit mx-auto sm:mx-0">
                <Shield className="w-3 h-3" />
                <span>Administrador</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#65733D]/10 text-[#65733D] w-fit mx-auto sm:mx-0">
                <UserCheck className="w-3 h-3" />
                <span>Colaborador</span>
              </span>
            )}
          </div>
          <div className="text-xs text-[#6D5C64] flex items-center justify-center sm:justify-start gap-1">
            <Mail className="w-3.5 h-3.5" />
            <span>{user.email}</span>
          </div>
          {user.telefono && (
            <div className="text-xs text-[#6D5C64] flex items-center justify-center sm:justify-start gap-1">
              <Phone className="w-3.5 h-3.5" />
              <span>{user.telefono}</span>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Info Form */}
      <div className="bg-white rounded-2xl border border-[#FBDAE3] p-6 shadow-xs space-y-4">
        <div className="border-b border-[#FBDAE3]/50 pb-3">
          <h3 className="text-base font-bold text-[#3A2D33] font-display">
            Datos Personales
          </h3>
          <p className="text-xs text-[#6D5C64]">Actualice su nombre visible y teléfono de contacto</p>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-bold text-[#3A2D33] mb-1">Nombre Completo *</label>
            <input
              id="input-profile-name"
              type="text"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#3A2D33] mb-1">Teléfono de Contacto</label>
            <input
              id="input-profile-phone"
              type="text"
              value={telefono}
              onChange={e => setTelefono(e.target.value)}
              placeholder="Ej: +52 55 1234 5678"
              className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#3A2D33] mb-1">Correo Electrónico (No editable)</label>
            <input
              type="text"
              value={user.email}
              disabled
              className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              id="btn-save-profile"
              disabled={isUpdatingProfile}
              className="px-5 py-2.5 rounded-xl bg-[#8E315E] hover:bg-[#7A294F] text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              {isUpdatingProfile ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar Cambios</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Change Password Form */}
      <div className="bg-white rounded-2xl border border-[#FBDAE3] p-6 shadow-xs space-y-4">
        <div className="border-b border-[#FBDAE3]/50 pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#8E315E]" />
            <h3 className="text-base font-bold text-[#3A2D33] font-display">
              Seguridad y Contraseña
            </h3>
          </div>
          <p className="text-xs text-[#6D5C64]">Modifique su contraseña de acceso al sistema</p>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-bold text-[#3A2D33] mb-1">Contraseña Actual *</label>
            <input
              id="input-current-password"
              type="password"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#3A2D33] mb-1">Nueva Contraseña *</label>
              <input
                id="input-new-password"
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#3A2D33] mb-1">Confirmar Nueva Contraseña *</label>
              <input
                id="input-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Repita la contraseña"
                className="w-full p-2.5 rounded-xl border border-[#FBDAE3] outline-none"
                required
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              id="btn-save-password"
              disabled={isUpdatingPassword}
              className="px-5 py-2.5 rounded-xl bg-[#3A2D33] hover:bg-black text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              {isUpdatingPassword ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Actualizando...</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Actualizar Contraseña</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
