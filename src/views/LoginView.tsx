import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { Flower2, Lock, Mail, ArrowRight, Shield, UserCheck, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export const LoginView: React.FC = () => {
  const { login } = useAuth();
  const { showSuccess, showError } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim()) {
      setErrorMessage('Por favor ingrese su correo electrónico.');
      return;
    }
    if (!password) {
      setErrorMessage('Por favor ingrese su contraseña.');
      return;
    }

    setIsLoading(true);
    const result = await login(email.trim(), password);
    setIsLoading(false);

    if (result.success) {
      showSuccess('¡Bienvenido al sistema de Floristería Emila!');
    } else {
      setErrorMessage(result.error || 'Credenciales incorrectas.');
      showError(result.error || 'Error al iniciar sesión.');
    }
  };

  const fillQuickCredentials = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-[#FFF7FA] flex flex-col items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="max-w-sm w-full"
      >
        {/* Brand Header */}
        <div className="text-center mb-4">
          <div className="inline-flex w-11 h-11 rounded-xl bg-gradient-to-br from-[#8E315E] to-[#7A294F] items-center justify-center text-white shadow-md shadow-[#8E315E]/20 mb-2">
            <Flower2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#8E315E] font-display tracking-tight">
            FLORISTERÍA EMILA
          </h1>
          <p className="text-xs text-[#6D5C64] mt-0.5 font-medium">
            Sistema de Gestión de Pedidos, Componentes y Entregas
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-md border border-[#FBDAE3]">
          <h2 className="text-base font-bold text-[#3A2D33] font-display mb-0.5">
            Iniciar Sesión
          </h2>
          <p className="text-xs text-[#6D5C64] mb-4">
            Ingrese sus credenciales registradas para acceder al sistema.
          </p>

          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-2.5 rounded-lg bg-[#9B2C2C]/10 border border-[#9B2C2C]/20 text-[#9B2C2C] text-xs font-semibold mb-3.5 flex items-center gap-2"
            >
              <span>{errorMessage}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-[#3A2D33] uppercase tracking-wider mb-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#6D5C64] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="input-login-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="ejemplo@emila.com"
                  className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] focus:ring-1 focus:ring-[#8E315E] outline-none transition-all placeholder:text-[#6D5C64]/40 bg-[#FFF7FA]/40"
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#3A2D33] uppercase tracking-wider mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-[#6D5C64] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="input-login-password"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-[#FBDAE3] focus:border-[#8E315E] focus:ring-1 focus:ring-[#8E315E] outline-none transition-all placeholder:text-[#6D5C64]/40 bg-[#FFF7FA]/40"
                  disabled={isLoading}
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              id="btn-login-submit"
              type="submit"
              disabled={isLoading}
              className="w-full mt-1.5 bg-[#8E315E] hover:bg-[#7A294F] text-white font-semibold py-2.5 px-4 rounded-lg shadow-xs flex items-center justify-center gap-1.5 text-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Verificando credenciales...</span>
                </>
              ) : (
                <>
                  <span>Ingresar al Sistema</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Quick Credentials Helper */}
          <div className="mt-5 pt-4 border-t border-[#FBDAE3]/60">
            <div className="text-[10px] font-bold text-[#6D5C64] uppercase tracking-wider text-center mb-2">
              Credenciales Iniciales de Acceso
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                id="btn-quick-admin"
                onClick={() => fillQuickCredentials('admin@emila.com', 'Admin123*')}
                className="p-2 rounded-lg border border-[#FBDAE3] hover:border-[#8E315E] hover:bg-[#FFF7FA] text-left transition-all text-xs cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[#8E315E] font-bold text-[11px]">
                  <Shield className="w-3 h-3" />
                  <span>Administrador</span>
                </div>
                <div className="text-[10px] text-[#6D5C64] truncate mt-0.5">admin@emila.com</div>
                <div className="text-[9px] text-gray-500 font-mono">Admin123*</div>
              </button>

              <button
                type="button"
                id="btn-quick-colaborador"
                onClick={() => fillQuickCredentials('colaborador@emila.com', 'Colaborador123*')}
                className="p-2 rounded-lg border border-[#FBDAE3] hover:border-[#65733D] hover:bg-[#FFF7FA] text-left transition-all text-xs cursor-pointer"
              >
                <div className="flex items-center gap-1 text-[#65733D] font-bold text-[11px]">
                  <UserCheck className="w-3 h-3" />
                  <span>Colaborador</span>
                </div>
                <div className="text-[10px] text-[#6D5C64] truncate mt-0.5">colaborador@emila.com</div>
                <div className="text-[9px] text-gray-500 font-mono">Colaborador123*</div>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
