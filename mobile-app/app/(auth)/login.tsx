import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { AlertCircle } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getErrorMessage } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { Text } from '@/components/ui/Text';
import { TextField, type TextFieldHandle } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/theme';
import { validateEmail, validatePassword } from '@/utils/validators';

export default function LoginScreen() {
  const { login } = useAuth();
  const passwordRef = useRef<TextFieldHandle>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const emailError = touched.email ? validateEmail(email) : null;
  const passwordError = touched.password ? validatePassword(password) : null;

  const handleSubmit = async () => {
    setTouched({ email: true, password: true });
    if (validateEmail(email) || validatePassword(password)) return;

    setServerError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (error) {
      setServerError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  const showRegisterInfo = () =>
    Alert.alert('¿Aún no eres socio?', 'Solicita tu inscripción en la recepción de cualquiera de nuestras sedes y recibirás tu acceso a la app.');

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.brand}>
            <Logo size={72} />
            <View style={styles.brandText}>
              <Text variant="display">GUANTE</Text>
              <Text variant="display" color={colors.gold} style={styles.brandSecond}>
                DORADO
              </Text>
            </View>
            <Text variant="label">CLUB DE BOXEO · APP DEL SOCIO</Text>
          </View>

          <View style={styles.form}>
            {serverError ? (
              <View style={styles.error} accessibilityRole="alert">
                <AlertCircle color={colors.danger} size={16} />
                <Text variant="body" color={colors.danger} style={styles.errorText}>
                  {serverError}
                </Text>
              </View>
            ) : null}

            <TextField
              label="CORREO"
              value={email}
              onChangeText={setEmail}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              error={emailError}
              placeholder="tu@correo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <TextField
              ref={passwordRef}
              label="CONTRASEÑA"
              value={password}
              onChangeText={setPassword}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              error={passwordError}
              placeholder="••••••••"
              secure
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleSubmit}
            />

            <Text variant="label" color={colors.gold} style={styles.forgot} onPress={() => router.push('/recuperar')} accessibilityRole="link">
              ¿OLVIDASTE TU CONTRASEÑA?
            </Text>

            <Button title="INGRESAR" loading={submitting} onPress={handleSubmit} style={styles.submit} />

            <Text variant="label" style={styles.register} onPress={showRegisterInfo} accessibilityRole="link">
              ¿NO ERES SOCIO? <Text variant="label" color={colors.gold}>REGÍSTRATE</Text>
            </Text>
          </View>

          <Text variant="label" style={styles.version}>
            © 2026 · V{Constants.expoConfig?.version ?? '1.0.0'}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, paddingHorizontal: 30, paddingVertical: 24, justifyContent: 'space-between', gap: 40 },
  brand: { alignItems: 'center', gap: 12, marginTop: 24 },
  brandText: { alignItems: 'center' },
  brandSecond: { marginTop: -6 },
  form: { gap: 24 },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: colors.dangerBg,
    borderLeftWidth: 2,
    borderLeftColor: colors.danger,
  },
  errorText: { flex: 1, fontSize: 12, lineHeight: 17 },
  submit: { marginTop: 0 },
  forgot: { alignSelf: 'flex-end', marginTop: -8 },
  register: { textAlign: 'center' },
  version: { textAlign: 'center', fontSize: 9 },
});
