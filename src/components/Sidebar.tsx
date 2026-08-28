import React from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  LayoutDashboard,
  ShoppingBag,
  PlusCircle,
  Layers,
  Users2,
  CalendarDays,
  BarChart3,
  UserCog,
  User,
  X,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, isOpen, onClose }) => {
  const { isAdmin, user } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, role: 'all' },
    { id: 'orders', label: 'Listado de Pedidos', icon: ShoppingBag, role: 'all' },
    { id: 'new-order', label: 'Nuevo Pedido', icon: PlusCircle, role: 'all', highlight: true },
    { id: 'components', label: 'Componentes e Inv.', icon: Layers, role: 'all' },
    { id: 'clients', label: 'Clientes', icon: Users2, role: 'all' },
    { id: 'calendar', label: 'Agenda de Entregas', icon: CalendarDays, role: 'all' },
    { id: 'reports', label: 'Reportes y Métricas', icon: BarChart3, role: 'all' },
    { id: 'users', label: 'Usuarios y Roles', icon: UserCog, role: 'admin' },
    { id: 'profile', label: 'Mi Perfil', icon: User, role: 'all' },
  ];

  const handleNavClick = (viewId: string) => {
    onNavigate(viewId);
    onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#3A2D33]/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 w-56 bg-white border-r border-[#FBDAE3] flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Mobile Header in Sidebar */}
        <div className="p-3 border-b border-[#FBDAE3] flex items-center justify-between lg:hidden">
          <div className="flex items-center gap-1.5">
            <span className="font-display font-bold text-base text-[#8E315E]">EMILA</span>
            <span className="text-[10px] text-[#6D5C64]">Floristería</span>
          </div>
          <button
            id="btn-close-sidebar"
            onClick={onClose}
            className="p-1 rounded-md text-[#6D5C64] hover:bg-[#FFF7FA]"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick CTA */}
        <div className="p-2.5 hidden lg:block">
          <button
            id="btn-sidebar-quick-order"
            onClick={() => onNavigate('new-order')}
            className="w-full bg-[#8E315E] hover:bg-[#7A294F] text-white font-semibold py-2 px-3 rounded-lg shadow-xs flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Crear Pedido</span>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-2 py-1 space-y-0.5 overflow-y-auto">
          {navItems.map(item => {
            if (item.role === 'admin' && !isAdmin) return null;

            const isActive = currentView === item.id || (item.id === 'orders' && currentView === 'order-detail');
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                id={`nav-link-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-[#FBDAE3]/70 text-[#8E315E] font-bold shadow-xs'
                    : 'text-[#6D5C64] hover:text-[#3A2D33] hover:bg-[#FFF7FA]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-[#8E315E]' : 'text-[#6D5C64]'
                  }`}
                />
                <span className="truncate flex-1">{item.label}</span>
                {item.highlight && !isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#65733D]"></span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer info in Sidebar */}
        <div className="p-2.5 border-t border-[#FBDAE3]/50 bg-[#FFF7FA]/60 text-[11px]">
          <div className="flex items-center gap-1.5 text-[#6D5C64] mb-0.5">
            <Sparkles className="w-3 h-3 text-[#8E315E]" />
            <span className="font-semibold text-[#3A2D33]">Floristería Emila</span>
          </div>
          <p className="text-[10px] text-[#6D5C64] truncate">
            Usuario: <span className="font-medium text-[#3A2D33]">{user?.nombre}</span>
          </p>
        </div>
      </aside>
    </>
  );
};
