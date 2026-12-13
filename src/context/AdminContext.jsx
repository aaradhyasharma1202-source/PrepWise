import { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const { user, signOut } = useAuth();
  const [toasts, setToasts] = useState([]);
  const adminUser = {
    name: user?.full_name || user?.username || 'Administrator',
    avatar: (user?.full_name || user?.username || 'A').slice(0, 2).toUpperCase(),
  };

  const removeToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const addToast = (message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => removeToast(id), 4200);
  };

  return (
    <AdminContext.Provider
      value={{ adminUser, logout: signOut, toasts, addToast, removeToast }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
