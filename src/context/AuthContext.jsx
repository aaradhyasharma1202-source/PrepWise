import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const isConfigured = isSupabaseConfigured();

  // Demo Fallback User when Supabase is not yet configured with real API keys
  const [demoUser, setDemoUser] = useState(() => {
    try {
      const saved = localStorage.getItem('prepwise_demo_auth');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Fetch student/admin profile from Supabase profiles table
  const fetchProfile = async (userId) => {
    if (!supabase || !userId) return null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.warn('Could not fetch user profile:', error.message);
        return null;
      }
      setProfile(data);
      return data;
    } catch (err) {
      console.error('Error fetching profile:', err);
      return null;
    }
  };

  useEffect(() => {
    if (!isConfigured || !supabase) {
      // In offline/demo mode, use demoUser if present
      if (demoUser) {
        setProfile({
          id: demoUser.id,
          email: demoUser.email,
          full_name: demoUser.name,
          role: demoUser.role || 'student',
          department: demoUser.department || 'Computer Science',
          semester: demoUser.semester || 'Semester 4',
          enrollment_id: demoUser.enrollmentId || 'PW-2024-001',
          attendance_rate: demoUser.attendanceRate || 92,
          cgpa: demoUser.cgpa || 3.82,
        });
      } else {
        setProfile(null);
      }
      setLoading(false);
      return;
    }

    // Live Supabase Auth Session
    const initializeAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth state changes (sign in, sign out, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser(session.user);
        await fetchProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [isConfigured, demoUser]);

  // Real Supabase Sign Up
  const signUp = async ({ email, password, fullName, department, semester }) => {
    if (!isConfigured) {
      // Offline/Demo sign up
      const mockNew = {
        id: `usr-${Date.now()}`,
        email,
        name: fullName,
        role: 'student',
        department: department || 'Computer Science',
        semester: semester || 'Semester 4',
        enrollmentId: `PW-2024-${Math.floor(100 + Math.random() * 900)}`,
        attendanceRate: 95,
        cgpa: 3.75,
      };
      setDemoUser(mockNew);
      localStorage.setItem('prepwise_demo_auth', JSON.stringify(mockNew));
      return { success: true, user: mockNew };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            department: department || 'Computer Science',
            semester: semester || 'Semester 4',
          },
        },
      });

      if (error) return { success: false, error: error.message };

      if (data.user) {
        setUser(data.user);
        await fetchProfile(data.user.id);
      }
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Real Supabase Sign In
  const signIn = async ({ email, password }) => {
    if (!isConfigured) {
      // Offline/Demo sign in
      const role = email.toLowerCase().includes('admin') ? 'admin' : 'student';
      const mockUser = {
        id: `usr-${role === 'admin' ? 'admin' : 'student'}`,
        email,
        name: role === 'admin' ? 'Dr. Sarah Mitchell' : 'Arsh Sharma',
        role,
        department: role === 'admin' ? 'Office of Academic Affairs' : 'Computer Science',
        semester: 'Semester 4',
        enrollmentId: role === 'admin' ? 'ADM-01' : 'PW-2024-001',
        attendanceRate: 94,
        cgpa: 3.82,
      };
      setDemoUser(mockUser);
      localStorage.setItem('prepwise_demo_auth', JSON.stringify(mockUser));
      return { success: true, user: mockUser, role };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) return { success: false, error: error.message };

      setUser(data.user);
      const userProfile = await fetchProfile(data.user.id);
      return { success: true, user: data.user, role: userProfile?.role || 'student' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Sign Out
  const signOut = async () => {
    if (isConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    setDemoUser(null);
    localStorage.removeItem('prepwise_demo_auth');
    localStorage.removeItem('prepwise_admin_auth_v1');
  };

  // Password Reset
  const resetPassword = async (email) => {
    if (!isConfigured) {
      return { success: true, message: 'Demo mode: Password reset email simulated.' };
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Profile update
  const updateProfile = async (updates) => {
    if (!user || !supabase || !isConfigured) {
      setProfile((prev) => ({ ...prev, ...updates }));
      return { success: true };
    }

    // Disallow role tampering from client
    const { role, id, ...safeUpdates } = updates;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ ...safeUpdates, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (error) return { success: false, error: error.message };

      await fetchProfile(user.id);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const activeRole = profile?.role || (demoUser?.role ?? 'student');
  const isAdmin = activeRole === 'admin';
  const isStudent = activeRole === 'student';
  const isAuthenticated = Boolean(user || demoUser);

  return (
    <AuthContext.Provider
      value={{
        user: user || demoUser,
        profile,
        role: activeRole,
        isAdmin,
        isStudent,
        isAuthenticated,
        loading,
        isConfigured,
        signUp,
        signIn,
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
