import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

/**
 * const { user, status, login, register, adminLogin, logout, checkSession } = useAuth();
 * status: 'loading' | 'authenticated' | 'unauthenticated' | 'error'
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
