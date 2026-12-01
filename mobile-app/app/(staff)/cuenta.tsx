import { Alert, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/context/AuthContext';
import { useSede } from '@/context/SedeContext';
import { SedeSelector } from '@/features/staff/SedeSelector';
import { colors } from '@/theme';
import { initials } from '@/utils/format';

// Lo que la app móvil deja deliberadamente a la plataforma web.
const SOLO_WEB = [
  'Alta y edición de socios',
  'Planes de membresía y precios',
  'Sucursales y aforo',
  'Reportes financieros en PDF',
  'Contenido de entrenamiento con IA',
];

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text variant="label">{label}</Text>
      <Text variant="body" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export default function CuentaScreen() {
  const { usuario, logout } = useAuth();
  const { puedeCambiar } = useSede();

  const confirmLogout = () =>
    Alert.alert('Cerrar sesión', '¿Seguro que deseas salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: () => void logout() },
    ]);

  if (!usuario) return null;
  const esAdmin = usuario.rol === 'ADMINISTRADOR';

  return (
    <Screen>
      <View style={styles.header}>
        <Avatar initials={initials(usuario.nombre, usuario.apellido)} size={84} />
        <Text variant="title" style={styles.name}>
          {`${usuario.nombre} ${usuario.apellido}`.toUpperCase()}
        </Text>
        <Pill label={esAdmin ? 'ADMINISTRADOR' : 'RECEPCIONISTA'} tone={esAdmin ? 'warning' : 'success'} />
      </View>

      <View style={styles.card}>
        <InfoRow label="CORREO" value={usuario.email} />
        {usuario.telefono ? <InfoRow label="TELÉFONO" value={usuario.telefono} /> : null}
        <InfoRow label="SEDE ASIGNADA" value={usuario.sucursal?.nombre ?? '—'} />
      </View>

      <Text variant="label" style={styles.section}>
        {puedeCambiar ? '— SEDE DE TRABAJO' : '— SEDE'}
      </Text>
      <SedeSelector />
      {puedeCambiar ? (
        <Text variant="caption" style={styles.hint}>
          Filtra el panel y los socios. Los cobros e ingresos se registran en la sede elegida (o en tu sede si eliges TODAS).
        </Text>
      ) : null}

      <Text variant="label" style={styles.section}>
        — SOLO EN LA PLATAFORMA WEB
      </Text>
      <View style={styles.card}>
        {SOLO_WEB.map((item) => (
          <Text key={item} variant="body" color={colors.subtext} style={styles.webItem}>
            {`· ${item}`}
          </Text>
        ))}
      </View>

      <Button title="CERRAR SESIÓN" variant="outline" onPress={confirmLogout} style={styles.logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: 8, marginBottom: 24 },
  name: { fontSize: 26, textAlign: 'center' },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16, paddingVertical: 4 },
  infoRow: { paddingVertical: 12, gap: 4, borderBottomWidth: 1, borderBottomColor: colors.border },
  section: { marginTop: 24, marginBottom: 10 },
  hint: { marginTop: 8 },
  webItem: { paddingVertical: 8 },
  logout: { marginTop: 28 },
});
