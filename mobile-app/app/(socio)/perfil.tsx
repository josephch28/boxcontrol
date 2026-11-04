import type { ReactNode } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight, LogOut, Receipt } from 'lucide-react-native';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/context/AuthContext';
import { useCarnet } from '@/hooks/queries';
import { colors } from '@/theme';
import { initials } from '@/utils/format';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text variant="label">{label}</Text>
      <Text variant="body" style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function MenuItem({ icon, label, onPress, danger = false }: { icon: ReactNode; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.menuItem, pressed && styles.menuPressed]}
    >
      {icon}
      <Text variant="bodyBold" color={danger ? colors.danger : colors.bone} style={styles.menuLabel}>
        {label}
      </Text>
      {danger ? null : <ChevronRight color={colors.muted} size={20} />}
    </Pressable>
  );
}

export default function PerfilScreen() {
  const { usuario, logout } = useAuth();
  const { data: carnet } = useCarnet();

  const confirmLogout = () =>
    Alert.alert('Cerrar sesión', '¿Seguro que deseas salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: () => void logout() },
    ]);

  if (!usuario) return null;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text variant="display" color={colors.gold} style={styles.avatarText}>
            {initials(usuario.nombre, usuario.apellido)}
          </Text>
        </View>
        <Text variant="title" style={styles.name}>
          {`${usuario.nombre} ${usuario.apellido}`.toUpperCase()}
        </Text>
        {carnet ? (
          <Text variant="mono" color={colors.gold}>
            {carnet.socio.numeroSocio}
          </Text>
        ) : null}
      </View>

      <View style={styles.card}>
        <InfoRow label="CORREO" value={usuario.email} />
        {carnet ? <InfoRow label="CÉDULA" value={carnet.socio.cedula} /> : null}
        {usuario.telefono ? <InfoRow label="TELÉFONO" value={usuario.telefono} /> : null}
        {carnet?.socio.sucursal ? <InfoRow label="SEDE" value={carnet.socio.sucursal} /> : null}
        {carnet?.membresia.plan ? <InfoRow label="PLAN" value={carnet.membresia.plan} /> : null}
      </View>

      <View style={styles.menu}>
        <MenuItem icon={<Receipt color={colors.gold} size={20} />} label="Mis pagos" onPress={() => router.push('/pagos')} />
        <MenuItem icon={<LogOut color={colors.danger} size={20} />} label="Cerrar sesión" onPress={confirmLogout} danger />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: 8, marginBottom: 24 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.avatar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 34 },
  name: { fontSize: 26 },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16 },
  infoRow: { paddingVertical: 14, gap: 4, borderBottomWidth: 1, borderBottomColor: colors.border },
  infoValue: { fontSize: 14 },
  menu: { marginTop: 24, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuPressed: { backgroundColor: colors.surface },
  menuLabel: { flex: 1 },
});
