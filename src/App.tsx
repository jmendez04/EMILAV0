import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ToastProvider } from './context/ToastContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { LoginView } from './views/LoginView.tsx';
import { DashboardView } from './views/DashboardView.tsx';
import { OrdersListView } from './views/OrdersListView.tsx';
import { OrderFormView } from './views/OrderFormView.tsx';
import { OrderDetailView } from './views/OrderDetailView.tsx';
import { ComponentsView } from './views/ComponentsView.tsx';
import { ClientsView } from './views/ClientsView.tsx';
import { UsersView } from './views/UsersView.tsx';
import { ProfileView } from './views/ProfileView.tsx';
import { CalendarView } from './views/CalendarView.tsx';
import { ReportsView } from './views/ReportsView.tsx';
import { Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

function MainLayout() {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [viewParams, setViewParams] = useState<any>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigate = (view: string, params: any = {}) => {
    // Role protection
    if (view === 'users' && !isAdmin) {
      setCurrentView('dashboard');
      return;
    }
    setViewParams(params);
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FFF7FA] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-[#8E315E] mb-3" />
        <p className="text-sm font-semibold text-[#8E315E]">Cargando Floristería Emila...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginView />;
  }

  return (
    <div className="min-h-screen bg-[#FFF7FA] flex flex-col text-[#3A2D33]">
      {/* Top Navbar */}
      <Navbar
        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
        onNavigate={navigate}
        currentView={currentView}
      />

      <div className="flex-1 flex">
        {/* Sidebar */}
        <Sidebar
          currentView={currentView}
          onNavigate={navigate}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 lg:pl-56 p-3 sm:p-4 lg:p-5 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView + (viewParams.orderId || '')}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {currentView === 'dashboard' && <DashboardView onNavigate={navigate} />}
              {currentView === 'orders' && <OrdersListView onNavigate={navigate} />}
              {currentView === 'new-order' && <OrderFormView onNavigate={navigate} />}
              {currentView === 'edit-order' && (
                <OrderFormView orderId={viewParams.orderId} onNavigate={navigate} />
              )}
              {currentView === 'order-detail' && (
                <OrderDetailView orderId={viewParams.orderId} onNavigate={navigate} />
              )}
              {currentView === 'components' && <ComponentsView />}
              {currentView === 'clients' && <ClientsView onNavigate={navigate} />}
              {currentView === 'users' && <UsersView />}
              {currentView === 'profile' && <ProfileView />}
              {currentView === 'calendar' && <CalendarView onNavigate={navigate} />}
              {currentView === 'reports' && <ReportsView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </ToastProvider>
  );
}
