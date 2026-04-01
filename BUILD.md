# Kairo — Guía de Build y Publicación

## Desarrollo local

```bash
# 1. Instalar dependencias
npm install

# 2. Arrancar el servidor de desarrollo
npm run dev
# → http://localhost:5173
```

La app funciona completa en el navegador. IndexedDB y localStorage
están disponibles en web. Las notificaciones usan la Web Notifications
API como fallback.

---

## Build de producción (PWA)

```bash
npm run build
# Genera /dist con todos los assets optimizados
```

Para probar el build localmente antes de subir:
```bash
npm run preview
# → http://localhost:4173
```

---

## Publicar como APK / AAB en Google Play

### Requisitos previos

- Node.js 18+
- Java Development Kit 17+ (`java -version`)
- Android Studio instalado con SDK 34+
- Variable de entorno `ANDROID_HOME` apuntando al SDK

### Paso 1 — Preparar el build web

```bash
npm run build
```

### Paso 2 — Agregar la plataforma Android (solo la primera vez)

```bash
npx cap add android
```

Esto crea la carpeta `/android` con el proyecto nativo.

### Paso 3 — Sincronizar assets web con el proyecto nativo

```bash
npx cap sync
```

Ejecutar este comando después de cada `npm run build`.
Copia `/dist` al proyecto Android y actualiza los plugins.

### Paso 4 — Configurar el ícono nativo

En Android Studio, reemplazar los recursos en:
```
android/app/src/main/res/
  mipmap-hdpi/ic_launcher.png       (72×72)
  mipmap-xhdpi/ic_launcher.png      (96×96)
  mipmap-xxhdpi/ic_launcher.png     (144×144)
  mipmap-xxxhdpi/ic_launcher.png    (192×192)
```

Alternativa: usar Android Studio → Resource Manager → + → Image Asset

### Paso 5 — Ícono de notificación

Crear `ic_reminder` en:
```
android/app/src/main/res/drawable/ic_reminder.xml
```

Ejemplo de vector drawable monocromo (requerido por Android para notificaciones):
```xml
<vector xmlns:android="http://schemas.android.com/apk/res/android"
  android:width="24dp"
  android:height="24dp"
  android:viewportWidth="24"
  android:viewportHeight="24">
  <path
    android:fillColor="@android:color/white"
    android:pathData="M12,2C6.48,2 2,6.48 2,12s4.48,10 10,10 10-4.48 10-10S17.52,2 12,2zm0,18c-4.41,0-8-3.59-8-8s3.59-8 8-8 8,3.59 8,8-3.59,8-8,8zm.5-13H11v6l5.25,3.15.75-1.23-4.5-2.67V7z"/>
</vector>
```

### Paso 6 — Abrir en Android Studio y generar el AAB

```bash
npx cap open android
```

En Android Studio:
1. Build → Generate Signed Bundle / APK
2. Elegir Android App Bundle (AAB) para Play Store
3. Crear o seleccionar un keystore
4. Completar el proceso de firma
5. El archivo `.aab` queda en `android/app/release/`

### Paso 7 — Subir a Google Play Console

1. Ir a [play.google.com/console](https://play.google.com/console)
2. Crear nueva app → "Kairo"
3. En "Production" → "Create new release"
4. Subir el `.aab`
5. Completar ficha de la app (descripción, capturas de pantalla)
6. Enviar a revisión

---

## Permisos de Android declarados automáticamente por Capacitor

Los siguientes permisos se agregan automáticamente al `AndroidManifest.xml`
cuando ejecutas `npx cap sync`:

```xml
<!-- LocalNotifications -->
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />

<!-- Haptics -->
<uses-permission android:name="android.permission.VIBRATE" />
```

No hay permisos de red, cámara, micrófono ni localización.
Kairo funciona 100% offline.

---

## Variables de entorno

Kairo no usa variables de entorno en runtime.
No hay API keys, tokens ni endpoints de red.

---

## Actualizar la versión

1. Incrementar `version` en `package.json`
2. Incrementar `versionCode` y `versionName` en
   `android/app/build.gradle`
3. `npm run build && npx cap sync`
4. Generar nuevo AAB firmado
5. Subir a Play Console como nueva release

---

## Estructura de archivos generados tras `npm run build`

```
dist/
  index.html
  assets/
    index-[hash].js    (~180KB gzip)
    index-[hash].css   (~8KB gzip)
  manifest.webmanifest
  sw.js
  favicon.svg
  icons/
    icon-192.png
    icon-512.png
    apple-touch-icon.png
```

---

## Tecnologías

| Capa | Tecnología |
|---|---|
| UI | React 18 + Framer Motion |
| Estilos | Tailwind CSS 3 |
| Build | Vite 5 |
| Base de datos | IndexedDB vía idb |
| Ajustes | Capacitor Preferences |
| Notificaciones | Capacitor LocalNotifications |
| PWA | Service Worker (cache-first) |
| Android | Capacitor 6 |
