import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { session } from '@/api/session';
import { authService } from '@/api/services';
import { unregisterPushNotifications } from '@/features/notifications/pushNotifications';
import type { Usuario } from '@/api/types';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  status: AuthStatus;
  usuario: Usuario | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// La app móvil es para socios y recepción; la administración se realiza en la plataforma web.
const ROLES_PERMITIDOS: Usuario['rol'][] = ['CLIENTE', 'RECEPCIONISTA'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const clearSession = useCallback(async () => {
    await session.clear();
    queryClient.clear();
    setUsuario(null);
    setStatus('unauthenticated');
  }, [queryClient]);

  useEffect(() => {
    session.setUnauthorizedHandler(() => void clearSession());
    return () => session.setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let cancelled = false;
    session
      .load()
      .catch(() => null)
      .then((stored) => {
        if (cancelled) return;
        setUsuario(stored?.usuario ?? null);
        setStatus(stored ? 'authenticated' : 'unauthenticated');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { token, usuario: authenticated } = await authService.login(email, password);
    if (!ROLES_PERMITIDOS.includes(authenticated.rol)) {
      throw new Error('Esta aplicación es para socios y recepción. Usa la plataforma web para administrar el club.');
    }
    await session.save({ token, usuario: authenticated });
    setUsuario(authenticated);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    await unregisterPushNotifications();
    await clearSession();
  }, [clearSession]);

  const value = useMemo(() => ({ status, usuario, login, logout }), [status, usuario, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return context;
}
