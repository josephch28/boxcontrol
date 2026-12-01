import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useMutation } from '@tanstack/react-query';
import { Flashlight, FlashlightOff, Keyboard } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getErrorMessage } from '@/api/client';
import { recepcionService } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/StateViews';
import { Text } from '@/components/ui/Text';
import { useSede } from '@/context/SedeContext';
import { ManualEntryModal } from '@/features/recepcion/ManualEntryModal';
import { ScanResultPanel } from '@/features/recepcion/ScanResultPanel';
import { useNombreSede } from '@/features/staff/SedeSelector';
import { colors } from '@/theme';

const FRAME_SIZE = 250;

function PermissionGate({ onRequest, canAskAgain }: { onRequest: () => void; canAskAgain: boolean }) {
  return (
    <View style={styles.gate}>
      <Text variant="title">CÁMARA REQUERIDA</Text>
      <Text variant="body" color={colors.muted} style={styles.gateText}>
        {canAskAgain
          ? 'Para registrar el ingreso de los socios necesitamos acceso a la cámara.'
          : 'El permiso de cámara fue denegado. Actívalo desde los ajustes del teléfono para escanear carnets.'}
      </Text>
      {canAskAgain ? <Button title="PERMITIR CÁMARA" onPress={onRequest} style={styles.gateButton} /> : null}
    </View>
  );
}

export default function EscanerScreen() {
  const { sedeOperativa, puedeCambiar } = useSede();
  const nombreSede = useNombreSede(sedeOperativa);
  const [manualOpen, setManualOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  // El escáner emite varios eventos por segundo: la ref bloquea lecturas duplicadas antes del re-render.
  const locked = useRef(false);

  const checkIn = useMutation({
    // El administrador registra en la sede elegida; al recepcionista el backend le impone la suya.
    mutationFn: (identificador: { codigoQr: string } | { cedula: string }) =>
      recepcionService.registrarIngreso(identificador, puedeCambiar ? sedeOperativa : undefined),
    onSuccess: (result) =>
      void Haptics.notificationAsync(
        result.permitido ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
      ),
    onError: () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  });

  const handleScan = ({ data }: BarcodeScanningResult) => {
    if (locked.current) return;
    locked.current = true;
    checkIn.mutate({ codigoQr: data.trim() });
  };

  const scanNext = () => {
    checkIn.reset();
    locked.current = false;
  };

  const submitManual = (cedula: string) => {
    setManualOpen(false);
    locked.current = true;
    checkIn.mutate({ cedula });
  };

  if (!permission) return <LoadingState />;

  const hasResult = checkIn.isSuccess || checkIn.isError;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text variant="label" color={colors.bone}>
            CONTROL DE INGRESO
          </Text>
          <Text variant="label" color={colors.gold}>
            {nombreSede.replace('SEDE ', '')}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ingresar cédula manualmente"
          hitSlop={12}
          disabled={checkIn.isPending}
          onPress={() => setManualOpen(true)}
          style={styles.manual}
        >
          <Keyboard color={colors.gold} size={18} />
          <Text variant="label" color={colors.gold}>
            CÉDULA
          </Text>
        </Pressable>
      </View>

      {!permission.granted ? (
        <PermissionGate onRequest={() => void requestPermission()} canAskAgain={permission.canAskAgain} />
      ) : (
        <View style={styles.camera}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={torch}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={hasResult || checkIn.isPending ? undefined : handleScan}
          />

          {!hasResult ? (
            <View style={styles.overlay} pointerEvents="box-none">
              <Text variant="title" style={styles.hint}>
                ENCUADRE EL QR{'\n'}DEL SOCIO
              </Text>
              <View style={styles.frame}>
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </View>
              <View style={styles.status}>
                <View style={styles.statusDot} />
                <Text variant="label" color={colors.gold}>
                  {checkIn.isPending ? 'VALIDANDO…' : 'ESCANEANDO'}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={torch ? 'Apagar linterna' : 'Encender linterna'}
                style={styles.torch}
                onPress={() => setTorch((t) => !t)}
              >
                {torch ? <FlashlightOff color={colors.bone} size={22} /> : <Flashlight color={colors.bone} size={22} />}
              </Pressable>
            </View>
          ) : null}
        </View>
      )}

      {hasResult ? (
        <ScanResultPanel
          result={checkIn.data}
          errorMessage={checkIn.error ? getErrorMessage(checkIn.error) : undefined}
          onNext={scanNext}
        />
      ) : null}
      <ManualEntryModal visible={manualOpen} onClose={() => setManualOpen(false)} onSubmit={submitManual} />
    </SafeAreaView>
  );
}

const CORNER = 28;
const corner = { position: 'absolute', width: CORNER, height: CORNER, borderColor: colors.gold } as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14 },
  headerText: { flexDirection: 'row', gap: 12 },
  manual: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  camera: { flex: 1, backgroundColor: '#000' },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 28 },
  hint: { textAlign: 'center', fontSize: 24, textShadowColor: '#000', textShadowRadius: 8 },
  frame: { width: FRAME_SIZE, height: FRAME_SIZE },
  corner,
  topLeft: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  topRight: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 14, paddingVertical: 8 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold },
  torch: { position: 'absolute', bottom: 24, right: 24, padding: 14, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 28 },
  gate: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  gateText: { textAlign: 'center' },
  gateButton: { alignSelf: 'stretch', marginTop: 8 },
});
