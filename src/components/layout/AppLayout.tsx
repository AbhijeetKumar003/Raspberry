import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '@/context/authContext';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
        userName={user?.name ?? ''}
        onLogout={logout}
      />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
