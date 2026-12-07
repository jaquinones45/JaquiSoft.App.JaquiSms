# Guía de publicación del APK

## Verdad del artefacto Android (7 dic 2026)

| Dato | Valor |
| --- | --- |
| Paquete | `com.jaquisoft.jaquisms` |
| Versión | `1.0.0` (`versionCode` 1) |
| SDK mínimo | 26 (Android 8.0) |
| SDK objetivo | 35 |
| Flavors | `dev`, `staging`, `prod` |
| Sufijos | `.dev`, `.staging`, sin sufijo en `prod` |
| APK release actual | `app/build/outputs/apk/prod/release/app-prod-release-unsigned.apk` |
| APK firmado | **No existe** |
| `keystore.properties` | **No existe** en el repositorio |

El APK `debug` y el release **sin firmar** no se distribuyen. La landing no debe apuntar a
ellos bajo ninguna circunstancia.

## Requisitos

- JDK 17 y Android SDK con build-tools compatibles con `compileSdk 35`.
- `keystore.properties` local con la clave de release (ver [ANDROID_SIGNING.md](ANDROID_SIGNING.md)).
- Acceso de escritura a R2 solo desde el entorno de publicación (CI o máquina autorizada).
- Autorización explícita para publicar la versión.

## Compilación

```bash
cd JaquiSoft.Mobile.JaquiSMS
export JAVA_HOME=/ruta/jdk-17
export ANDROID_HOME=/ruta/android-sdk

./gradlew :app:assembleProdRelease
```

Salida esperada con firma configurada:

```
app/build/outputs/apk/prod/release/app-prod-release.apk
```

Si no hay `keystore.properties`, Gradle produce `app-prod-release-unsigned.apk`. Ese archivo
**no es publicable** y no debe subirse a R2.

## Verificación previa

```bash
# Identidad y versión
$ANDROID_HOME/build-tools/<version>/aapt2 dump badging app-prod-release.apk

# Firma y certificado
$ANDROID_HOME/build-tools/<version>/apksigner verify --verbose --print-certs app-prod-release.apk

# Hash y tamaño
sha256sum app-prod-release.apk
stat -c%s app-prod-release.apk
```

Comprobar:

- `package: name='com.jaquisoft.jaquisms'` (sin `.dev` ni `.staging`).
- `versionCode='1'` y `versionName='1.0.0'` (o los valores de la nueva release).
- `sdkVersion:'26'` y `targetSdkVersion:'35'`.
- `apksigner` informa `Verifies` y al menos un esquema v2/v3.
- El certificado corresponde a la clave de release y no al debug keystore.
- El SHA-256 coincide con el que se publicará en el manifiesto.

## Cálculo de metadatos

```bash
VERSION=1.0.0
APK=app-prod-release.apk
SIZE=$(stat -c%s "$APK")
SHA=$(sha256sum "$APK" | cut -d' ' -f1)
echo "version=$VERSION size=$SIZE sha256=$SHA"
```

En Windows PowerShell:

```powershell
$apk = "app-prod-release.apk"
(Get-FileHash $apk -Algorithm SHA256).Hash.ToLower()
(Get-Item $apk).Length
```

## Publicación en R2

1. Crear una ruta nueva e inmutable:
   `jaquisms/releases/1.0.0/JaquiSMS-1.0.0.apk`.
2. Subir el APK con `Content-Type: application/vnd.android.package-archive` y
   `Cache-Control: public, max-age=31536000, immutable`.
3. Subir `JaquiSMS-1.0.0.apk.sha256` (solo el hash y, opcionalmente, el nombre).
4. Actualizar `releases.json` añadiendo la release al inicio.
5. Actualizar `latest.json` con la nueva release.
6. Verificar por HTTPS el tamaño, el hash y que `downloadUrl` abre el archivo correcto.
7. Abrir la landing y comprobar que el botón muestra la versión nueva.

Nunca se sobrescribe un APK ya publicado. Si el archivo es incorrecto, se publica una versión
nueva con `versionCode` superior.

## Manifiesto

`latest.json` debe incluir, como mínimo:

- `version` semver y `versionCode` creciente.
- `channel: "stable"` (o `beta` si aplica).
- `status: "available"`.
- `publishedAt` en UTC terminado en `Z`.
- `minAndroidVersion: "8.0"`, `minSdk: 26`.
- `sizeBytes` exacto y `sha256` real.
- `downloadUrl` HTTPS en `downloads.jaquisoft.com` terminado en `.apk`.
- `architectures` reales del APK (no inventarlas).
- `releaseNotes.es` y `releaseNotes.en`.

Ver [RELEASE_MANIFEST.md](RELEASE_MANIFEST.md).

## Instalación en el dispositivo (12 pasos)

Estos pasos coinciden con los publicados en la página de descarga:

1. Descargar el APK desde la página oficial.
2. Verificar la versión y el SHA-256 publicado.
3. Abrir el archivo desde la notificación o el gestor de archivos.
4. Autorizar temporalmente la instalación desde la fuente usada (navegador o gestor).
5. Instalar JaquiSMS y confirmar.
6. Abrir la aplicación.
7. Crear una cuenta o iniciar sesión con Google/GitHub si el operador lo configuró.
8. Registrar el teléfono como dispositivo gateway.
9. Conceder SMS, estado del teléfono y notificaciones.
10. Seleccionar la SIM de envío.
11. Activar el gateway y mantener el teléfono conectado.
12. Generar una API Key desde la app para las integraciones.

Al terminar, revocar el permiso de instalación desde fuentes externas si ya no se necesita.
**No desactivar Google Play Protect.** Si Android muestra una advertencia, verificar el origen
y el checksum antes de continuar.

## Actualizaciones

- Conservar el mismo certificado de firma; Android rechaza actualizaciones con otra clave.
- Aumentar siempre `versionCode`.
- Mantener la versión anterior descargable al menos hasta validar la nueva.
- Marcar como `deprecated` la anterior cuando ya no sea recomendada.
- Marcar como `withdrawn` solo ante un problema de seguridad o un defecto grave.

## Lista de verificación antes de publicar

- [ ] APK firmado con la clave de release.
- [ ] `apksigner verify` correcto.
- [ ] Paquete y flavor `prod` confirmados.
- [ ] `versionCode` mayor que el publicado.
- [ ] SHA-256 y tamaño recalculados del archivo exacto.
- [ ] Arquitecturas reales declaradas.
- [ ] Notas en español e inglés revisadas.
- [ ] Ruta nueva, sin sobrescribir.
- [ ] `latest.json` y `releases.json` actualizados y validados.
- [ ] Landing verificada en claro/oscuro y ES/EN.
- [ ] Descarga probada desde un teléfono Android.
- [ ] Autorización de publicación registrada.

## Pendientes reales

- Generar y custodiar la clave de release (no realizada en esta fase).
- Producir el primer APK firmado.
- Crear el bucket y el dominio de descargas (no realizados).
- Validar la instalación en un teléfono físico (pendiente de la fase Android).
