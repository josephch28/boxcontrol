import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { getErrorMessage } from '@/api/client';
import type { CategoriaEjercicio, NivelEntrenamiento, ObjetivoEntrenamiento, PerfilEntrenamiento } from '@/api/types';
import { OptionPicker, type PickerOption } from '@/components/ui/OptionPicker';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState, QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { ContentCard } from '@/features/contenido/ContentCard';
import { ExerciseTile } from '@/features/entrenamiento/ExerciseTile';
import { CATEGORIA_LABEL, NIVEL_LABEL, OBJETIVO_LABEL } from '@/features/entrenamiento/labels';
import { TodaySessionCard } from '@/features/entrenamiento/TodaySessionCard';
import {
  useActualizarPerfilEntrenamiento,
  useContenido,
  useEjercicios,
  usePerfilEntrenamiento,
  useRutinaDelDia,
} from '@/hooks/queries';
import { colors } from '@/theme';

const NIVELES: PickerOption<NivelEntrenamiento>[] = (Object.keys(NIVEL_LABEL) as NivelEntrenamiento[]).map((value) => ({
  value,
  label: `${NIVEL_LABEL[value]} ▾`,
}));

const OBJETIVOS = (Object.keys(OBJETIVO_LABEL) as ObjetivoEntrenamiento[]).map((value) => ({
  value,
  label: OBJETIVO_LABEL[value],
}));

type Filtro = 'TODOS' | CategoriaEjercicio;

function CategoryChips({ value, options, onChange }: { value: Filtro; options: Filtro[]; onChange: (v: Filtro) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text variant="label" color={selected ? colors.goldDark : colors.muted} style={styles.chipText}>
              {option === 'TODOS' ? 'TODOS' : CATEGORIA_LABEL[option]}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export default function RutinasScreen() {
  const rutina = useRutinaDelDia();
  const ejercicios = useEjercicios();
  const contenido = useContenido();
  const perfil = usePerfilEntrenamiento();
  const actualizarPerfil = useActualizarPerfilEntrenamiento();
  const [filtro, setFiltro] = useState<Filtro>('TODOS');

  const categorias = useMemo<Filtro[]>(
    () => ['TODOS', ...new Set((ejercicios.data ?? []).map((e) => e.categoria))],
    [ejercicios.data],
  );
  const visibles = useMemo(
    () => (ejercicios.data ?? []).filter((e) => filtro === 'TODOS' || e.categoria === filtro),
    [ejercicios.data, filtro],
  );

  const cambiarPerfil = (cambios: Partial<PerfilEntrenamiento>) => {
    if (!perfil.data) return;
    actualizarPerfil.mutate(
      { ...perfil.data, ...cambios },
      { onError: (error) => Alert.alert('No se pudo actualizar tu nivel', getErrorMessage(error)) },
    );
  };

  const refreshing = rutina.isRefetching || ejercicios.isRefetching || contenido.isRefetching;
  const refresh = () => {
    void rutina.refetch();
    void ejercicios.refetch();
    void contenido.refetch();
  };

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <ScreenHeader
        title="RUTINAS ·"
        action={
          perfil.data ? (
            <OptionPicker
              value={perfil.data.nivel}
              options={NIVELES}
              onChange={(nivel) => cambiarPerfil({ nivel })}
              accessibilityLabel="Cambiar nivel de entrenamiento"
            />
          ) : null
        }
      />

      {perfil.data ? (
        <View style={styles.goal}>
          <Text variant="label">OBJETIVO</Text>
          <Segmented
            value={perfil.data.objetivo}
            options={OBJETIVOS}
            onChange={(objetivo) => cambiarPerfil({ objetivo })}
            disabled={actualizarPerfil.isPending}
          />
        </View>
      ) : null}

      <QueryState
        isLoading={rutina.isLoading || actualizarPerfil.isPending}
        error={rutina.error}
        errorMessage={rutina.error ? getErrorMessage(rutina.error) : ''}
        onRetry={() => void rutina.refetch()}
      >
        {rutina.data ? <TodaySessionCard rutina={rutina.data} /> : null}
      </QueryState>

      <Text variant="label" style={styles.section}>
        — BIBLIOTECA DE EJERCICIOS
      </Text>
      <QueryState
        isLoading={ejercicios.isLoading}
        error={ejercicios.error}
        errorMessage={ejercicios.error ? getErrorMessage(ejercicios.error) : ''}
        onRetry={() => void ejercicios.refetch()}
      >
        <CategoryChips value={filtro} options={categorias} onChange={setFiltro} />
        <View style={styles.grid}>
          {visibles.map((ejercicio) => (
            <View key={ejercicio.id} style={styles.cell}>
              <ExerciseTile ejercicio={ejercicio} />
            </View>
          ))}
        </View>
      </QueryState>

      <Text variant="label" style={styles.section}>
        — PLANES DEL CLUB
      </Text>
      <QueryState
        isLoading={contenido.isLoading}
        error={contenido.error}
        errorMessage={contenido.error ? getErrorMessage(contenido.error) : ''}
        onRetry={() => void contenido.refetch()}
      >
        {contenido.data && contenido.data.length > 0 ? (
          <View style={styles.stack}>
            {contenido.data.map((item) => (
              <ContentCard key={item.id} contenido={item} />
            ))}
          </View>
        ) : (
          <EmptyState message="Tu entrenador aún no ha publicado planes de rutina o alimentación." />
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  goal: { gap: 8, marginBottom: 16 },
  section: { marginTop: 28, marginBottom: 12 },
  chips: { gap: 8, paddingBottom: 12 },
  chip: { borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, height: 30, justifyContent: 'center' },
  chipSelected: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { fontSize: 9 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  cell: { width: '50%', padding: 5 },
  stack: { gap: 12 },
});
