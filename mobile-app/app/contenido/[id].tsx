import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getErrorMessage } from '@/api/client';
import type { Contenido } from '@/api/types';
import { BackHeader } from '@/components/ui/BackHeader';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, QueryState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { contentEyebrow, contentMeta } from '@/features/contenido/ContentCard';
import { useContenido } from '@/hooks/queries';
import { colors } from '@/theme';

function Block({ title, subtitle, body }: { title: string; subtitle?: string; body: string }) {
  return (
    <View style={styles.block}>
      <View style={styles.blockHeader}>
        <Text variant="bodyBold" style={styles.blockTitle}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="mono" color={colors.gold}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Text variant="body" color={colors.muted}>
        {body}
      </Text>
    </View>
  );
}

function ContentBody({ contenido }: { contenido: Contenido }) {
  const { detalle } = contenido;

  return (
    <View style={styles.stack}>
      <Text variant="label" color={colors.gold}>
        {contentEyebrow(contenido)}
      </Text>
      <Text variant="display" style={styles.title}>
        {contenido.titulo}
      </Text>
      {detalle.resumen ? (
        <Text variant="body" color={colors.muted}>
          {detalle.resumen}
        </Text>
      ) : null}

      <View style={styles.meta}>
        {contentMeta(contenido).map((item) => (
          <View key={item} style={styles.chip}>
            <Text variant="caption">{item}</Text>
          </View>
        ))}
      </View>

      {detalle.bloques?.map((bloque) => (
        <Block key={bloque.paso} title={bloque.paso} subtitle={bloque.duracion.toUpperCase()} body={bloque.detalle} />
      ))}

      {detalle.macros ? (
        <View style={styles.macros}>
          {Object.entries(detalle.macros).map(([nombre, valor]) => (
            <View key={nombre} style={styles.macro}>
              <Text variant="label" style={styles.macroLabel}>
                {nombre.toUpperCase()}
              </Text>
              <Text variant="mono" color={colors.gold}>
                {valor}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {detalle.comidas?.map((comida) => (
        <Block key={comida.momento} title={comida.momento} body={`${comida.plato}\n${comida.detalle}`} />
      ))}

      {detalle.hidratacion ? <Block title="Hidratación" body={detalle.hidratacion} /> : null}
    </View>
  );
}

export default function ContenidoDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Reutiliza la lista en caché: no existe un endpoint por id y el contenido ya fue descargado.
  const { data, isLoading, error, refetch } = useContenido();
  const contenido = data?.find((item) => item.id === Number(id));

  return (
    <Screen>
      <BackHeader title="DETALLE" />
      <QueryState isLoading={isLoading} error={error} errorMessage={error ? getErrorMessage(error) : ''} onRetry={() => void refetch()}>
        {contenido ? <ContentBody contenido={contenido} /> : <EmptyState message="Este contenido ya no está disponible." />}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  title: { fontSize: 34, lineHeight: 36, letterSpacing: 1.5 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 10, paddingVertical: 6 },
  block: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 8 },
  blockHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  blockTitle: { flex: 1 },
  macros: { flexDirection: 'row', gap: 8 },
  macro: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: 12, gap: 6 },
  macroLabel: { fontSize: 8, letterSpacing: 2 },
});
