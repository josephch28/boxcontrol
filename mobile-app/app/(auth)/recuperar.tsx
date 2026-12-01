import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { AlertCircle, MailCheck } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getErrorMessage } from '@/api/client';
import { authService } from '@/api/services';
import { BackHeader } from '@/components/ui/BackHeader';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { colors } from '@/theme';
import { validateEmail, validateNewPassword, validateResetCode } from '@/utils/validators';

type Paso = 'correo' | 'codigo';

// Recuperación en dos pasos: el backend envía un código de 6 dígitos al correo y luego se fija la nueva contraseña.
export default function RecuperarScreen() {
  const [paso, setPaso] = useState<Paso>('correo');
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailError = intentado && paso === 'correo' ? validateEmail(email) : null;
  const codigoError = intentado && paso === 'codigo' ? validateResetCode(codigo) : null;
  const passwordError = intentado && paso === 'codigo' ? validateNewPassword(password) : null;
  const confirmacionError = intentado && paso === 'codigo' && confirmacion !== password ? 'Las contraseñas no coinciden' : null;

  const run = async (accion: () => Promise<void>) => {
    setError(null);
    setEnviando(true);
    try {
      await accion();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setEnviando(false);
    }
  };

  const enviarCodigo = () => {
    setIntentado(true);
    if (validateEmail(email)) return;
    void run(async () => {
      await authService.solicitarRecuperacion(email);
      setIntentado(false);
      setPaso('codigo');
    });
  };

  const restablecer = () => {
    setIntentado(true);
    if (validateResetCode(codigo) || validateNewPassword(password) || confirmacion !== password) return;
    void run(async () => {
      const message = await authService.restablecerPassword(email, codigo.trim(), password);
      Alert.alert('Contraseña actualizada', message, [{ text: 'Iniciar sesión', onPress: () => router.replace('/login') }]);
    });
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <BackHeader title="RECUPERAR ACCESO" />

          {error ? (
            <View style={styles.error} accessibilityRole="alert">
              <AlertCircle color={colors.danger} size={16} />
              <Text variant="body" color={colors.danger} style={styles.errorText}>
                {error}
              </Text>
            </View>
          ) : null}

          {paso === 'correo' ? (
            <View style={styles.form}>
              <Text variant="body" color={colors.muted}>
                Ingresa el correo de tu cuenta y te enviaremos un código de 6 dígitos para crear una contraseña nueva.
              </Text>
              <TextField
                label="CORREO"
                value={email}
                onChangeText={setEmail}
                error={emailError}
                placeholder="tu@correo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                returnKeyType="send"
                onSubmitEditing={enviarCodigo}
              />
              <Button title="ENVIAR CÓDIGO" loading={enviando} onPress={enviarCodigo} />
            </View>
          ) : (
            <View style={styles.form}>
              <View style={styles.sent}>
                <MailCheck color={colors.gold} size={20} />
                <Text variant="body" color={colors.subtext} style={styles.sentText}>
                  {`Si ${email.trim().toLowerCase()} está registrado, revisa tu bandeja: el código vence en 15 minutos.`}
                </Text>
              </View>
              <TextField
                label="CÓDIGO"
                value={codigo}
                onChangeText={(value) => setCodigo(value.replace(/\D/g, '').slice(0, 6))}
                error={codigoError}
                placeholder="000000"
                keyboardType="number-pad"
                maxLength={6}
                textContentType="oneTimeCode"
                autoComplete="one-time-code"
              />
              <TextField
                label="CONTRASEÑA NUEVA"
                value={password}
                onChangeText={setPassword}
                error={passwordError}
                secure
                autoCapitalize="none"
                textContentType="newPassword"
                autoComplete="new-password"
              />
              <TextField
                label="CONFIRMAR CONTRASEÑA"
                value={confirmacion}
                onChangeText={setConfirmacion}
                error={confirmacionError}
                secure
                autoCapitalize="none"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={restablecer}
              />
              <Text variant="caption">MÍNIMO 8 CARACTERES, CON LETRAS Y NÚMEROS</Text>
              <Button title="GUARDAR CONTRASEÑA" loading={enviando} onPress={restablecer} />
              <Button
                title="REENVIAR CÓDIGO"
                variant="outline"
                disabled={enviando}
                onPress={() => void run(async () => void (await authService.solicitarRecuperacion(email)))}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 16 },
  form: { gap: 22 },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    marginBottom: 16,
    backgroundColor: colors.dangerBg,
    borderLeftWidth: 2,
    borderLeftColor: colors.danger,
  },
  errorText: { flex: 1, fontSize: 12, lineHeight: 17 },
  sent: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  sentText: { flex: 1, fontSize: 13 },
});
