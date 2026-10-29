import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminNavbar from './AdminNavbar';
import AdminToast from './AdminToast';
import '../../styles/admin.css';

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="admin-layout">
      {/* Collapsible Sidebar */}
      <AdminSidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        closeMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Content Region */}
      <div className={`admin-main ${isCollapsed ? 'sidebar-collapsed' : ''}`}>
        <AdminNavbar onToggleMobile={() => setIsMobileOpen(!isMobileOpen)} />

        <main className="admin-page-content">
          <Outlet />
        </main>
      </div>

      {/* Global Admin Toast Notifications */}
      <AdminToast />
    </div>
  );
}
