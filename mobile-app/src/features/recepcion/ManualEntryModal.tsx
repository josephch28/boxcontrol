import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { colors } from '@/theme';
import { validateCedulaFormato } from '@/utils/validators';

interface ManualEntryModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (cedula: string) => void;
}

// Respaldo del escáner: registrar el ingreso con la cédula cuando el socio no trae su carnet.
export function ManualEntryModal({ visible, onClose, onSubmit }: ManualEntryModalProps) {
  const [cedula, setCedula] = useState('');
  const [touched, setTouched] = useState(false);
  const error = touched ? validateCedulaFormato(cedula) : null;

  const close = () => {
    setCedula('');
    setTouched(false);
    onClose();
  };

  const submit = () => {
    setTouched(true);
    if (validateCedulaFormato(cedula)) return;
    onSubmit(cedula.trim());
    setCedula('');
    setTouched(false);
  };

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Cerrar">
          <Pressable style={styles.sheet} onPress={() => undefined}>
            <Text variant="title">INGRESO MANUAL</Text>
            <Text variant="body" color={colors.muted}>
              Usa la cédula cuando el socio no tenga su carnet QR.
            </Text>
            <TextField
              label="CÉDULA"
              value={cedula}
              onChangeText={(value) => setCedula(value.replace(/\D/g, '').slice(0, 10))}
              error={error}
              keyboardType="number-pad"
              maxLength={10}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={submit}
            />
            <View style={styles.actions}>
              <Button title="CANCELAR" variant="outline" onPress={close} style={styles.action} />
              <Button title="VALIDAR" onPress={submit} style={styles.action} />
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 24 },
  sheet: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.goldMuted, padding: 20, gap: 16 },
  actions: { flexDirection: 'row', gap: 12 },
  action: { flex: 1, height: 48 },
});
