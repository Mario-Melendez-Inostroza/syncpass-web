import { createContext, useContext } from 'react';
import type { User } from './jwt';

/** El usuario inició sesión bien, pero no tiene permiso para este panel. */
export class AccessDeniedError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'AccesoDenegadoError';
  }
}

export type AuthState = { tipo: 'anonimo' } | { tipo: 'activa'; usuario: User };

export interface AuthContextValue {
  estado: AuthState;
  /** Lanza ApiError / SinConexionError / AccesoDenegadoError con un mensaje listo para mostrar. */
  iniciarSesion: (email: string, password: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
