import React from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Menu, User as UserIcon, LogOut, Flower2, Shield, UserCheck } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar: () => void;
  onNavigate: (view: string) => void;
  currentView: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, onNavigate }) => {
  const { user, logout, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#FBDAE3] px-3 sm:px-5 py-2 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-2.5">
        <button
          id="btn-sidebar-toggle"
          onClick={onToggleSidebar}
          className="lg:hidden p-1.5 rounded-lg text-[#3A2D33] hover:bg-[#FFF7FA] border border-[#FBDAE3] transition-colors"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 cursor-pointer select-none" onClick={() => onNavigate('dashboard')}>
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#8E315E] to-[#7A294F] flex items-center justify-center text-white shadow-xs">
            <Flower2 className="w-4 h-4" />
          </div>
          <div>
            <span className="font-display font-bold text-base text-[#8E315E] tracking-tight block leading-tight">
              EMILA
            </span>
            <span className="text-[9px] font-bold tracking-wider text-[#6D5C64] uppercase block leading-none">
              Floristería & Taller
            </span>
          </div>
        </div>
      </div>

      {user && (
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Role badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold border bg-[#FFF7FA] border-[#FBDAE3] text-[#3A2D33]">
            {isAdmin ? (
              <>
                <Shield className="w-3 h-3 text-[#8E315E]" />
                <span className="text-[#8E315E]">Administrador</span>
              </>
            ) : (
              <>
                <UserCheck className="w-3 h-3 text-[#65733D]" />
                <span className="text-[#65733D]">Colaborador</span>
              </>
            )}
          </div>

          {/* Profile link */}
          <button
            id="btn-nav-profile"
            onClick={() => onNavigate('profile')}
            className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-[#FFF7FA] border border-transparent hover:border-[#FBDAE3] transition-all text-left cursor-pointer"
          >
            <div className="w-7 h-7 rounded-md bg-[#FBDAE3] text-[#8E315E] flex items-center justify-center font-bold text-xs">
              {user.nombre.charAt(0).toUpperCase()}
            </div>
            <div className="hidden md:block leading-tight">
              <div className="text-xs font-bold text-[#3A2D33] truncate max-w-[120px]">{user.nombre}</div>
              <div className="text-[10px] text-[#6D5C64] truncate max-w-[120px]">{user.email}</div>
            </div>
          </button>

          {/* Logout button */}
          <button
            id="btn-logout"
            onClick={logout}
            title="Cerrar sesión"
            className="p-1.5 rounded-lg text-[#9B2C2C] hover:bg-[#9B2C2C]/10 border border-[#9B2C2C]/20 transition-colors cursor-pointer"
            aria-label="Cerrar sesión"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </header>
  );
};
