import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BebasNeue_400Regular, useFonts } from '@expo-google-fonts/bebas-neue';
import { Manrope_400Regular, Manrope_500Medium, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { SedeProvider } from '@/context/SedeContext';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});

function RootNavigator() {
  const { status, usuario } = useAuth();
  const [fontsLoaded] = useFonts({
    BebasNeue_400Regular,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });

  const ready = fontsLoaded && status !== 'loading';

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="index" />

      <Stack.Protected guard={status === 'unauthenticated'}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={usuario?.rol === 'CLIENTE'}>
        <Stack.Screen name="(socio)" />
        <Stack.Screen name="pagos" />
        <Stack.Screen name="contenido/[id]" />
        <Stack.Screen name="sesion" />
        <Stack.Screen name="ejercicio/[id]" />
        {/* Sin gesto de retroceso: salir del entrenamiento se confirma desde la pantalla */}
        <Stack.Screen name="entrenamiento" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack.Protected>

      <Stack.Protected guard={usuario?.rol === 'RECEPCIONISTA' || usuario?.rol === 'ADMINISTRADOR'}>
        <Stack.Screen name="(staff)" />
        <Stack.Screen name="socio/[id]" />
        <Stack.Screen name="cobro/[id]" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SedeProvider>
            <StatusBar style="light" />
            <RootNavigator />
          </SedeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
