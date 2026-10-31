import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AlertCircle, Inbox } from 'lucide-react-native';
import { colors } from '@/theme';
import { Button } from './Button';
import { Text } from './Text';

export function LoadingState() {
  return (
    <View style={styles.center} accessibilityLabel="Cargando">
      <ActivityIndicator color={colors.gold} size="large" />
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <AlertCircle color={colors.danger} size={32} />
      <Text variant="body" color={colors.subtext} style={styles.message}>
        {message}
      </Text>
      {onRetry ? <Button title="REINTENTAR" variant="outline" onPress={onRetry} style={styles.retry} /> : null}
    </View>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.center}>
      <Inbox color={colors.muted} size={32} />
      <Text variant="body" color={colors.muted} style={styles.message}>
        {message}
      </Text>
    </View>
  );
}

interface QueryStateProps {
  isLoading: boolean;
  error: unknown;
  errorMessage: string;
  onRetry: () => void;
  children: ReactNode;
}

// Resuelve los tres estados habituales de una consulta (cargando, error, contenido).
export function QueryState({ isLoading, error, errorMessage, onRetry, children }: QueryStateProps) {
  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState message={errorMessage} onRetry={onRetry} />;
  return <>{children}</>;
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 64 },
  message: { textAlign: 'center', maxWidth: 280 },
  retry: { alignSelf: 'stretch', marginTop: 8, paddingHorizontal: 32 },
});
