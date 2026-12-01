import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import type { RutinaDelDia } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';
import { BoxerAnimation } from './animation/BoxerAnimation';
import { INTENSIDAD_TONE, NIVEL_LABEL } from './labels';

// Primer ejercicio de técnica (o el primero disponible) para la animación de portada.
const coverAnimation = (rutina: RutinaDelDia) =>
  (rutina.fases.find((f) => f.fase === 'TECNICA') ?? rutina.fases[0])?.items[0]?.ejercicio.animacion ?? 'guardia';

export function TodaySessionCard({ rutina }: { rutina: RutinaDelDia }) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.texts}>
          <Text variant="label" color={colors.gold} style={styles.eyebrow}>
            {`SESIÓN DE HOY · ${NIVEL_LABEL[rutina.nivel]}`}
          </Text>
          <Text variant="title" style={styles.title}>
            {rutina.titulo}
          </Text>
          <Pill label={`INTENSIDAD ${rutina.intensidad}`} tone={INTENSIDAD_TONE[rutina.intensidad]} />
        </View>
        <BoxerAnimation animation={coverAnimation(rutina)} size={112} />
      </View>

      <Text variant="body" color={colors.muted} style={styles.reason}>
        {rutina.motivo}
      </Text>

      <View style={styles.meta}>
        <Text variant="caption">{`${rutina.duracionMin} MIN`}</Text>
        <Text variant="caption">{`${rutina.totalEjercicios} EJERCICIOS`}</Text>
        <Text variant="caption">{`${rutina.kcalAprox} KCAL`}</Text>
        <Text variant="caption" color={colors.goldMuted}>
          GENERADA HOY
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title="EMPEZAR" onPress={() => router.push('/entrenamiento')} style={styles.primary} />
        <Button title="VER SESIÓN" variant="outline" onPress={() => router.push('/sesion')} style={styles.secondary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.goldMuted, padding: 18, gap: 14 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  texts: { flex: 1, gap: 8, alignItems: 'flex-start' },
  eyebrow: { fontSize: 9 },
  title: { fontSize: 28, lineHeight: 30 },
  reason: { fontSize: 13 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  actions: { flexDirection: 'row', gap: 10 },
  primary: { flex: 1, height: 48 },
  secondary: { flex: 1, height: 48 },
});
