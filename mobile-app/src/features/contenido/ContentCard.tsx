import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import type { Contenido } from '@/api/types';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

const NIVEL_LABEL = { PRINCIPIANTE: 'PRINCIPIANTE', INTERMEDIO: 'INTERMEDIO', AVANZADO: 'AVANZADO' } as const;

// Metadatos de una tarjeta según el tipo de contenido (rutina o plan de alimentación).
export function contentMeta(contenido: Contenido): string[] {
  const { detalle, tipo } = contenido;
  if (tipo === 'RUTINA') {
    return [
      detalle.duracion ? detalle.duracion.replace(/minutos?/i, 'MIN').toUpperCase() : null,
      detalle.totalBloques ? `${detalle.totalBloques} BLOQUES` : null,
      detalle.caloriasAprox ? `${detalle.caloriasAprox} KCAL` : null,
    ].filter((v): v is string => Boolean(v));
  }
  return [
    detalle.comidas ? `${detalle.comidas.length} COMIDAS` : null,
    detalle.caloriasAprox ? `${detalle.caloriasAprox.toLocaleString('en-US')} KCAL` : null,
  ].filter((v): v is string => Boolean(v));
}

export const contentEyebrow = (c: Contenido) =>
  c.tipo === 'ALIMENTACION' ? 'ALIMENTACIÓN' : `FUERZA · ${NIVEL_LABEL[c.nivel]}`;

const openDetail = (id: number) => router.push({ pathname: '/contenido/[id]', params: { id: String(id) } });

interface ContentCardProps {
  contenido: Contenido;
  featured?: boolean;
}

export function ContentCard({ contenido, featured = false }: ContentCardProps) {
  const meta = contentMeta(contenido);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${contenido.titulo}. ${contentEyebrow(contenido)}`}
      onPress={() => openDetail(contenido.id)}
      style={({ pressed }) => [styles.card, featured && styles.featured, pressed && styles.pressed]}
    >
      <Text variant="label" color={colors.gold} style={styles.eyebrow}>
        {featured ? `SESIÓN DE HOY · ${NIVEL_LABEL[contenido.nivel]}` : contentEyebrow(contenido)}
      </Text>
      <Text variant="title" style={featured ? styles.featuredTitle : styles.title} numberOfLines={featured ? 3 : 2}>
        {contenido.titulo}
      </Text>
      {featured && contenido.detalle.resumen ? (
        <Text variant="body" color={colors.muted} numberOfLines={3}>
          {contenido.detalle.resumen}
        </Text>
      ) : null}
      <View style={styles.meta}>
        {meta.map((item) => (
          <Text key={item} variant="caption">
            {item}
          </Text>
        ))}
        <Text variant="caption" color={colors.goldMuted}>
          REV. IA
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 8 },
  featured: { borderColor: colors.goldMuted, padding: 20, gap: 12 },
  pressed: { backgroundColor: colors.surface },
  eyebrow: { fontSize: 9 },
  title: { fontSize: 20 },
  featuredTitle: { fontSize: 28, lineHeight: 30 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 4 },
});
