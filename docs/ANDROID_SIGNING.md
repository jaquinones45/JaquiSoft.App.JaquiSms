# Firma Android — JaquiSMS

## Principios

1. La clave de firma es propiedad del titular de JaquiSoft y se genera **fuera** de este
   repositorio.
2. Nunca se guarda en Git, en R2 público, en la landing ni en variables `VITE_*`.
3. Perder la clave impide publicar actualizaciones sobre la misma aplicación.
4. Esta fase **no genera ni reemplaza** claves; solo documenta el procedimiento.

## Estado actual

- No existe `keystore.properties` en `JaquiSoft.Mobile.JaquiSMS`.
- No existe un APK firmado.
- Gradle solo configura `signingConfigs.release` cuando `keystore.properties` existe; en caso
  contrario produce `app-prod-release-unsigned.apk`.
- El archivo `.gitignore` del proyecto Android excluye `*.keystore`, `*.jks` (según el
  patrón del repositorio) y `keystore.properties`.

## Creación de la clave (una sola vez)

Ejecutar en una máquina segura, con la ruta fuera del repositorio:

```bash
keytool -genkeypair -v \
  -keystore /ruta/segura/jaquisms-release.jks \
  -alias jaquisms-release \
  -keyalg RSA -keysize 4096 \
  -validity 10000 \
  -storetype JKS
```

Recomendaciones:

- Usar una contraseña larga y única, gestionada en un password manager.
- Guardar el `.jks` en dos copias cifradas y offline en ubicaciones distintas.
- Registrar el alias, la fecha de creación y el SHA-256 del certificado.
- No reutilizar claves de otros productos.
- No enviar la clave por correo ni mensajería.

> `-validity 10000` días (~27 años) es una recomendación operativa, no un requisito de
> Android. La política final la decide el titular.

## `keystore.properties`

Archivo local en la raíz del proyecto Android, nunca versionado:

```properties
storeFile=/ruta/segura/jaquisms-release.jks
storePassword=********
keyAlias=jaquisms-release
keyPassword=********
```

`app/build.gradle.kts` lo lee desde `rootProject.file("keystore.properties")`. Si el archivo
no existe, el build release queda sin firmar.

## Compilación firmada

```bash
cd JaquiSoft.Mobile.JaquiSMS
./gradlew :app:assembleProdRelease
```

Artefacto esperado: `app/build/outputs/apk/prod/release/app-prod-release.apk`.

Verificar:

```bash
apksigner verify --verbose --print-certs app-prod-release.apk
```

Debe indicar que la firma es válida y mostrar la huella del certificado de release. Si
muestra el certificado de debug o no verifica, **no publicar**.

## Huella del certificado

```bash
keytool -list -v -keystore /ruta/segura/jaquisms-release.jks -alias jaquisms-release
```

Guardar el SHA-256 del certificado en la documentación interna de releases. No es secreto,
pero permite detectar sustituciones.

## Backups

- Dos copias cifradas, offline, en ubicaciones físicas distintas.
- Verificar periódicamente que las copias abren con la contraseña registrada.
- Documentar quién custodia la clave y el procedimiento de recuperación.
- No almacenar la contraseña junto al archivo.

## Rotación e incidentes

- Android no permite cambiar de clave manteniendo el mismo `applicationId` sin perder la
  posibilidad de actualizar la app instalada. Una rotación implica un plan de migración o una
  aplicación nueva.
- Si la clave se ve comprometida: revocar la publicación, marcar la versión como `withdrawn`,
  notificar a los operadores y evaluar un nuevo `applicationId` o la pérdida de continuidad
  de actualizaciones.
- Si se pierde la clave: no es posible firmar actualizaciones sobre la misma app; documentar
  el incidente y planificar la migración.

## Uso en CI

- Guardar el keystore como secreto base64 en un entorno protegido con aprobación manual.
- Inyectar las contraseñas como secretos, nunca en el YAML.
- Borrar el keystore temporal al finalizar el job (`if: always()`).
- Restringir el workflow a `workflow_dispatch` y a ramas protegidas.
- No imprimir secretos ni el contenido del archivo.

Propuesta en [GITHUB_ACTIONS_RELEASE.md](GITHUB_ACTIONS_RELEASE.md); no implementada.

## Errores frecuentes

| Síntoma | Causa probable |
| --- | --- |
| APK `unsigned` | No existe `keystore.properties` o la ruta es incorrecta |
| `Failed to read key` | Alias o contraseña incorrectos |
| `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | El teléfono tiene una versión firmada con otra clave |
| `apksigner` no verifica | APK modificado o firma incompleta |
| Gradle no encuentra el archivo | `storeFile` relativo mal resuelto; usar ruta absoluta |

## Lo que no se debe hacer

- Versionar el `.jks` o `keystore.properties`.
- Subir la clave a R2, a la landing o a un artefacto de CI público.
- Compartir contraseñas por chat o correo.
- Publicar un APK `debug` o `unsigned`.
- Regenerar la clave «para probar» sobre una app ya distribuida.
