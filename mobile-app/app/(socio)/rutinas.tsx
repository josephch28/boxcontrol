import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getErrorMessage } from '@/api/client';
import type { TipoContenido } from '@/api/types';
import { OptionPicker, type PickerOption } from '@/components/ui/OptionPicker';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState, QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { ContentCard } from '@/features/contenido/ContentCard';
import { useContenido } from '@/hooks/queries';

type Filtro = 'TODOS' | TipoContenido;

const FILTROS: PickerOption<Filtro>[] = [
  { value: 'TODOS', label: 'TODO →' },
  { value: 'RUTINA', label: 'RUTINAS →' },
  { value: 'ALIMENTACION', label: 'ALIMENTACIÓN →' },
];

export default function RutinasScreen() {
  const [filtro, setFiltro] = useState<Filtro>('TODOS');
  const { data, isLoading, error, refetch, isRefetching } = useContenido(filtro === 'TODOS' ? undefined : filtro);

  const [destacado, ...resto] = useMemo(() => data ?? [], [data]);

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()}>
      <ScreenHeader
        title="RUTINAS ·"
        action={<OptionPicker value={filtro} options={FILTROS} onChange={setFiltro} accessibilityLabel="Filtrar contenido" />}
      />

      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {!destacado ? (
          <EmptyState message="Aún no hay contenido publicado. Vuelve pronto: tu entrenador está preparando nuevas sesiones." />
        ) : (
          <View style={styles.stack}>
            <ContentCard contenido={destacado} featured />
            {resto.length > 0 ? (
              <>
                <Text variant="label" style={styles.section}>
                  — MÁS DE LA SEMANA
                </Text>
                {resto.map((contenido) => (
                  <ContentCard key={contenido.id} contenido={contenido} />
                ))}
              </>
            ) : null}
          </View>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  section: { marginTop: 12 },
});
