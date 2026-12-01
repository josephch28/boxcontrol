# 📱 BoxControl Móvil — App del Socio y Control de Ingreso

App multiplataforma (Android/iOS) del club **Guante Dorado**, construida con **React Native + Expo (TypeScript)** según la propuesta del proyecto. Consume la misma API REST del panel web.

Un solo binario con dos experiencias, según el rol de la cuenta:

| Rol | Pantallas |
| :--- | :--- |
| **CLIENTE (socio)** | Carnet QR · Rutinas y alimentación · Historial de asistencias · Perfil · Mis pagos |
| **RECEPCIONISTA** | Panel de su sede · Escáner QR (o cédula) · Socios: búsqueda, ficha y cobro rápido · Cuenta |
| **ADMINISTRADOR** | Lo mismo que recepción, con selector de sede (Todas / Norte / Sur) |

La app del personal es una versión simplificada del panel web: alta y edición de socios, planes, sucursales, reportes PDF y contenido IA se mantienen en la web.

## ✅ Cobertura de requerimientos (Propuesta §6)

| Código | Requerimiento | Implementación |
| :--- | :--- | :--- |
| RF-M01 | Inicio de sesión del cliente | `app/(auth)/login.tsx` · `POST /api/auth/login` · sesión en `expo-secure-store` |
| RF-M02 | Carnet digital con QR único | `src/features/carnet/MembershipCard.tsx` (`react-native-qrcode-svg`) · `GET /api/movil/carnet` |
| RF-M03 | Recepcionista escanea QR y registra ingreso | `app/(recepcion)/escaner.tsx` (`expo-camera`) · `POST /api/asistencias/checkin` |
| RF-M04 | Estado de membresía (activa/vencida, vencimiento) | Pastilla de estado, fecha de vencimiento y días restantes en el carnet |
| RF-M05 | Notificación push por vencimiento próximo | `expo-notifications` + job horario en el backend (`services/vencimientoJob.js`) |
| RF-M06 | Historial de asistencias | `app/(socio)/historial.tsx` · `GET /api/movil/asistencias?mes=YYYY-MM` |
| RF-M07 | Rutinas y recomendaciones de alimentación | `app/(socio)/rutinas.tsx`: sesión del día **generada automáticamente** (`GET /api/movil/rutina-del-dia`), biblioteca animada (`GET /api/movil/ejercicios`) y planes publicados por el admin (`GET /api/movil/contenido`) |
| RF-M08 | Historial de pagos | `app/pagos.tsx` · `GET /api/movil/pagos?anio=YYYY` (+ estado de cuenta en PDF) |

Además, el backend avisa por push cuando el administrador publica una nueva rutina o plan.

## 🥊 Entrenamiento automático con animaciones

- **Catálogo propio** de 35 ejercicios de boxeo (`backend/src/data/ejerciciosBoxeo.js`): golpeo, defensa, juego de pies, saco, acondicionamiento, core, calentamiento y enfriamiento, con pasos, errores comunes y músculos. Sin licencias de terceros.
- **Generador de rutinas** (`backend/src/services/generadorRutina.js`): arma la sesión del día por fases según el **nivel** y **objetivo** del socio, el **enfoque del día de la semana** y su **constancia** (asistencias de las últimas 2 semanas: suave, moderada o alta). Es determinista: la misma rutina todo el día y una nueva al siguiente.
- **Animaciones vectoriales** (`src/features/entrenamiento/animation/`): un boxeador de trazo dorado animado con Reanimated + SVG (21 movimientos: jab, cross, gancho, uppercut, esquivas, comba, saco, burpees, flexiones, plancha…). Respeta "reducir movimiento" del sistema.
- **Modo entrenamiento** (`app/entrenamiento.tsx`): temporizador por rounds y descansos, pantalla siempre encendida, vibración en cada cambio y cuenta regresiva, pausa y saltar.
- El socio elige su nivel y objetivo en la pestaña Rutinas (`/api/movil/perfil-entrenamiento`, tabla `perfiles_entrenamiento`).

## 🏗️ Arquitectura

```text
mobile-app/
├── app/                       # Rutas (Expo Router, basado en archivos)
│   ├── _layout.tsx            # Providers, fuentes y guardas por rol (Stack.Protected)
│   ├── (auth)/login.tsx
│   ├── (socio)/               # Tabs: carnet, rutinas, historial, perfil
│   ├── (recepcion)/escaner.tsx
│   ├── pagos.tsx
│   └── contenido/[id].tsx
└── src/
    ├── api/                   # Cliente Axios, sesión segura, servicios y tipos del contrato
    ├── components/ui/         # Sistema de diseño (Text, Button, Pill, StatTile, ...)
    ├── config/env.ts          # Resolución de la URL del backend
    ├── context/AuthContext    # Estado de sesión y autorización por rol
    ├── features/              # Lógica y vistas por dominio (carnet, contenido, pagos, recepcion, notifications)
    ├── hooks/queries.ts       # Consultas con TanStack Query (caché, reintentos, pull-to-refresh)
    ├── theme/                 # Paleta, tipografías y espaciados (mismos tokens que la web)
    └── utils/                 # Formato de fechas/moneda y validadores
```

**Decisiones clave**

- **Estilo idéntico a la web y mockups 10–16:** misma paleta (`#0B0B0D`, dorado `#E8B84A`, hueso `#F5EFE0`), Bebas Neue / Manrope / JetBrains Mono y esquinas rectas.
- **Seguridad:** JWT en `SecureStore` (Keychain/Keystore); un `401` cierra la sesión automáticamente; el rol se valida en la app (guardas de ruta) **y** en la API (`esCliente`).
- **Estados completos:** cada pantalla maneja carga, error con reintento y vacío.
- **Resiliencia:** el registro de push nunca bloquea la app; el escáner bloquea lecturas duplicadas y diferencia "acceso denegado" (resultado de negocio) de "sin conexión".
- **TypeScript estricto** y alias `@/` hacia `src/`.

## ⚡ Puesta en marcha

1. Backend activo (`iniciar_backend.bat`, puerto 4000) con MySQL en XAMPP. La primera vez que inicia crea las tablas nuevas `dispositivos_push` y `notificaciones`.
2. Instalar y arrancar la app:
   ```bash
   cd mobile-app
   npm install
   npm start
   ```
3. Abrir con **Expo Go** (misma red Wi‑Fi que la PC) o un emulador (`a` para Android).

La URL de la API se detecta sola a partir de la IP de la PC que sirve Metro. Para forzarla, copia `.env.example` a `.env` y ajusta `EXPO_PUBLIC_API_URL`. Si el celular no conecta, permite el puerto **4000** en el firewall de Windows.

### Cuentas de prueba

| Perfil | Correo | Contraseña |
| :--- | :--- | :--- |
| Socio (vence mañana) | `marco.rivera@mail.com` | `Socio123*` |
| Socio (vence en 2 días) | `lucia.pk@mail.com` | `Socio123*` |
| Socio (plan trimestral activo) | `camila.reyes@mail.com` | `Socio123*` |
| Socio dado de baja (login bloqueado) | `gabriela.torres@mail.com` | `Socio123*` |
| Recepción Norte | `recepcion.norte@boxcontrol.com` | `Recep123*` |
| Administrador | `admin@boxcontrol.com` | `Admin123*` |

> Los vencimientos se calculan respecto a la fecha en que se ejecutó el seed. Antes de una demostración ejecuta `npm run seed` en `backend` para que "vence mañana" y "vence en 2 días" vuelvan a ser ciertos.

> Para probar el escáner con dos teléfonos: uno inicia sesión como socio y muestra su carnet; el otro como recepcionista y lo escanea.

### Notificaciones push

- Requieren un **dispositivo físico**. En Android, **Expo Go (SDK 53+) no soporta push remoto**: usa un development build (`npx expo run:android` o EAS Build) y configura `extra.eas.projectId` en `app.json`.
- El backend revisa cada hora las membresías que vencen en `NOTIF_DIAS_VENCIMIENTO` días (3 por defecto) y registra cada aviso para no repetirlo.

## 🔍 Verificación

```bash
npm run typecheck      # tsc --noEmit
npx expo-doctor        # salud del proyecto y versiones del SDK
```
