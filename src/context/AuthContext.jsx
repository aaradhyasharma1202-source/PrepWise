import { createContext, useContext, useEffect, useState } from 'react';
import { api, clearAccessToken, getAccessToken, setAccessToken } from '../lib/api';

const AuthContext = createContext();
const USER_STORAGE_KEY = 'prepwise_api_user';

function getStoredUser() {
  if (!getAccessToken()) return null;
  try {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.warn('Failed to load saved account:', error);
    return null;
  }
}

function saveUser(user) {
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

function mapUser(user) {
  return {
    ...user,
    full_name: user.fullName || user.name || user.username,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!getAccessToken()) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    api.get('/auth/me')
      .then(({ user: currentUser }) => {
        if (!active) return;
        const restoredUser = mapUser(currentUser);
        saveUser(restoredUser);
        setUser(restoredUser);
      })
      .catch((error) => {
        if (!active) return;
        console.warn('Could not restore the Java backend session:', error);
        clearAccessToken();
        saveUser(null);
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const authenticate = async (path, credentials) => {
    const response = await api.post(path, credentials, { authenticated: false });
    const authenticatedUser = mapUser(response.user);
    setAccessToken(response.token);
    saveUser(authenticatedUser);
    setUser(authenticatedUser);
    return { success: true, user: authenticatedUser, role: authenticatedUser.role };
  };

  const signUp = async ({ username, email, fullName, studentGrade, password }) => {
    try {
      return await authenticate('/auth/register', {
        username: username.trim(),
        email: email.trim(),
        fullName: fullName.trim(),
        studentGrade: studentGrade.trim(),
        password,
      });
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signInAt = async (path, { username, email, password }) => {
    try {
      return await authenticate(path, {
        username: (username || email || '').trim(),
        password,
      });
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signIn = (credentials) => signInAt('/auth/login', credentials);
  const signInTeacher = (credentials) =>
    signInAt('/auth/teacher/login', credentials);
  const signInAdmin = (credentials) =>
    signInAt('/auth/admin/login', credentials);

  const signOut = async () => {
    try {
      if (getAccessToken()) await api.post('/auth/logout', {});
    } finally {
      clearAccessToken();
      saveUser(null);
      setUser(null);
      localStorage.removeItem('prepwise_admin_auth_v1');
    }
  };

  const resetPassword = async () => ({
    success: false,
    error: 'Password reset is not available in the Java backend yet.',
  });

  const updateProfile = async () => ({
    success: false,
    error: 'Profile updates are not available in the Java backend yet.',
  });

  const isAdmin = user?.role === 'admin';
  const isTeacher = user?.role === 'teacher';
  const isStudent = user?.role === 'student';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile: user,
        role: user?.role || 'student',
        isAdmin,
        isTeacher,
        isStudent,
        isAuthenticated: Boolean(user),
        loading,
        signUp,
        signIn,
        signInTeacher,
        signInAdmin,
        signOut,
        resetPassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
