# GitHub Actions — propuesta de release

> **Estado:** propuesta de diseño. **No hay workflows implementados** en este repositorio y
> no se configuraron secretos. La publicación automática queda fuera del alcance de la fase
> 10.1 y requiere autorización.

## Objetivo

Automatizar la compilación firmada del APK `prod`, su verificación y la actualización de los
manifiestos en R2, con aprobación humana y sin exponer secretos.

## Disparador

- Solo `workflow_dispatch` (manual).
- Entorno de GitHub `release` con revisores obligatorios.
- Rama protegida `main`.
- Entrada `version` validada contra el `versionName` del proyecto Android.

No se dispara en `push`, `tag` ni `schedule`: publicar un APK es una acción deliberada.

## Secretos necesarios

| Secreto | Uso |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Keystore de release codificado en base64 |
| `ANDROID_KEYSTORE_PASSWORD` | Contraseña del keystore |
| `ANDROID_KEY_ALIAS` | Alias de la clave |
| `ANDROID_KEY_PASSWORD` | Contraseña de la clave |
| `R2_ACCOUNT_ID` | Endpoint S3 de R2 |
| `R2_ACCESS_KEY_ID` | Token de escritura |
| `R2_SECRET_ACCESS_KEY` | Secreto del token |

Los secretos viven en el entorno protegido, nunca en el YAML, en `VITE_*` ni en artefactos.

## Flujo propuesto

1. Checkout de la rama protegida.
2. Configurar JDK 17 y Android SDK.
3. Restaurar el keystore desde base64 en un archivo temporal fuera del workspace versionado.
4. Escribir `keystore.properties` con rutas y secretos.
5. Ejecutar pruebas y `:app:assembleProdRelease`.
6. Verificar con `apksigner verify --print-certs` y `aapt2 dump badging`.
7. Comprobar que el paquete es `com.jaquisoft.jaquisms` y que `versionCode` es mayor que el
   publicado (consulta a `releases.json`).
8. Calcular SHA-256 y tamaño.
9. Construir `latest.json` y actualizar `releases.json`.
10. Subir el APK a un prefijo nuevo `releases/<version>/` con caché inmutable.
11. Subir el manifiesto con caché corta.
12. Ejecutar una comprobación HTTPS del APK y del manifiesto.
13. Borrar keystore y `keystore.properties` con `if: always()`.

## Esquema de workflow (ilustrativo)

```yaml
name: Release APK (propuesta)
on:
  workflow_dispatch:
    inputs:
      version:
        description: 'Versión semver ya definida en Gradle (ej. 1.0.0)'
        required: true
        type: string

permissions:
  contents: read

jobs:
  release:
    runs-on: ubuntu-latest
    environment: release
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'
      - name: Restaurar keystore
        env:
          KEYSTORE_B64: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}
        run: |
          echo "$KEYSTORE_B64" | base64 -d > "$RUNNER_TEMP/release.jks"
          cat > keystore.properties <<EOF
          storeFile=$RUNNER_TEMP/release.jks
          storePassword=${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          keyAlias=${{ secrets.ANDROID_KEY_ALIAS }}
          keyPassword=${{ secrets.ANDROID_KEY_PASSWORD }}
          EOF
      - name: Compilar y probar
        run: |
          ./gradlew :app:testProdReleaseUnitTest :app:assembleProdRelease
      - name: Verificar firma
        run: |
          BUILD_TOOLS=$(ls "$ANDROID_HOME/build-tools" | sort -V | tail -1)
          "$ANDROID_HOME/build-tools/$BUILD_TOOLS/apksigner" verify --verbose \
            app/build/outputs/apk/prod/release/app-prod-release.apk
      - name: Calcular metadatos
        run: |
          APK=app/build/outputs/apk/prod/release/app-prod-release.apk
          echo "SHA256=$(sha256sum "$APK" | cut -d' ' -f1)" >> "$GITHUB_ENV"
          echo "SIZE=$(stat -c%s "$APK")" >> "$GITHUB_ENV"
      - name: Limpiar credenciales
        if: always()
        run: |
          rm -f keystore.properties "$RUNNER_TEMP/release.jks"
```

La carga a R2, la construcción de JSON y la verificación posterior se omiten aquí a
propósito: requieren decisiones del titular (bucket, dominio, formato de notas y política de
aprobación) y no deben copiarse sin revisión.

## Reglas de seguridad

- El workflow no se ejecuta en forks ni en pull requests.
- El entorno `release` exige aprobación manual.
- No se imprimen secretos ni se suben como artefactos.
- El keystore temporal se elimina siempre.
- El `versionCode` se valida contra el manifiesto antes de subir.
- No se sobrescribe un APK existente; si la ruta ya existe, el job falla.
- No se modifica DNS ni se crean recursos Cloudflare desde el workflow.
- Las credenciales R2 se limitan al prefijo `jaquisms/`.
- Se registra el SHA-256 y el certificado en el resumen del job (sin secretos).

## Limitaciones actuales

- No hay repositorio Git inicializado en el workspace raíz, por lo que no existe Actions
  configurado.
- No hay keystore ni APK firmado.
- No hay bucket R2 ni dominio de descargas.
- El flujo de publicación real debe validarse primero de forma manual.

## Checklist para habilitarlo en el futuro

- [ ] Autorización explícita del titular.
- [ ] Repositorio remoto y rama protegida.
- [ ] Entorno `release` con revisores.
- [ ] Secretos cargados y rotados.
- [ ] Keystore respaldado fuera de GitHub.
- [ ] Bucket y dominio listos.
- [ ] Prueba en seco con una versión de staging.
- [ ] Validación de la descarga en un Android físico.
