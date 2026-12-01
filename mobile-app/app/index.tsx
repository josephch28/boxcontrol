import { Redirect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';

// Punto de entrada "/": al cambiar la sesión, Expo Router vuelve aquí y se redirige según el rol.
export default function Index() {
  const { status, usuario } = useAuth();

  if (status !== 'authenticated' || !usuario) return <Redirect href="/login" />;
  if (usuario.rol === 'RECEPCIONISTA' || usuario.rol === 'ADMINISTRADOR') return <Redirect href="/panel" />;
  return <Redirect href="/carnet" />;
}
