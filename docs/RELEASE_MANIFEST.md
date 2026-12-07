# Contrato del manifiesto de releases

## Archivos

| Archivo | Contenido |
| --- | --- |
| `latest.json` | Un único objeto `ReleaseManifest` con la release vigente |
| `releases.json` | `{ "releases": ReleaseManifest[] }`, ordenado de más reciente a más antigua |

Ambos se sirven por HTTPS desde `https://downloads.jaquisoft.com/jaquisms/`. La landing
valida los dos con el mismo schema Zod estricto.

## Ejemplo de `latest.json`

```json
{
  "version": "1.0.0",
  "versionCode": 1,
  "channel": "stable",
  "status": "available",
  "publishedAt": "2026-12-01T00:00:00Z",
  "minAndroidVersion": "8.0",
  "minSdk": 26,
  "sizeBytes": 12345678,
  "downloadUrl": "https://downloads.jaquisoft.com/jaquisms/releases/1.0.0/JaquiSMS-1.0.0.apk",
  "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "architectures": ["arm64-v8a", "armeabi-v7a"],
  "releaseNotes": {
    "es": ["Primera versión firmada de JaquiSMS Gateway."],
    "en": ["First signed release of JaquiSMS Gateway."]
  }
}
```

> El ejemplo usa un SHA-256 ficticio (`a` repetida 64 veces) y un tamaño de muestra. No es
> una release real. El manifiesto real debe generarse a partir del APK firmado.

## Ejemplo de `releases.json`

```json
{
  "releases": [
    { "version": "1.0.0", "versionCode": 1, "status": "available", "...": "resto de campos" },
    { "version": "0.9.0", "versionCode": 9, "status": "deprecated", "...": "resto de campos" }
  ]
}
```

El array debe incluir todas las versiones que se quieran listar en `/releases` y en
`/releases/:version`.

## Campos

| Campo | Tipo | Obligatorio | Validación |
| --- | --- | --- | --- |
| `version` | string | Sí | `/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/` |
| `versionCode` | integer | Sí | > 0 |
| `channel` | enum | Sí | `stable`, `beta` |
| `status` | enum | No (default `available`) | `available`, `deprecated`, `withdrawn` |
| `publishedAt` | string | Sí | ISO UTC `YYYY-MM-DDTHH:mm:ss[.SSS]Z` |
| `minAndroidVersion` | string | Sí | 1–20 caracteres |
| `minSdk` | integer | Sí | 21–99 |
| `sizeBytes` | integer | Sí | > 0 |
| `downloadUrl` | string | Sí | URL HTTPS, host permitido, path `.apk` |
| `sha256` | string | Sí | 64 hexadecimales |
| `architectures` | array | Sí | ≥1 de la lista permitida |
| `releaseNotes.es` | string[] | Sí | Puede ser vacío |
| `releaseNotes.en` | string[] | Sí | Puede ser vacío |

Cualquier propiedad adicional invalida el documento. Esto evita que un error de publicación
pase desapercibido.

## Estados

| `status` | Significado | Efecto en UI |
| --- | --- | --- |
| `available` | Release vigente | Descarga habilitada |
| `deprecated` | Versión anterior aún descargable | Descarga habilitada + advertencia |
| `withdrawn` | Retirada por un problema | Descarga bloqueada + explicación |

`latest.json` no debería apuntar a una release `withdrawn`; si ocurre, la landing bloquea el
botón y mantiene el mensaje. Para retirar una versión se actualiza su estado en
`releases.json` y se publica un nuevo `latest.json` con la versión anterior o el estado
correspondiente.

## Reglas de publicación

1. `versionCode` debe ser estrictamente mayor que el de cualquier release anterior.
2. `version` no puede repetirse aunque el APK se recompile.
3. Una ruta `releases/<version>/` es inmutable: si hay un error, se publica otra versión.
4. `downloadUrl` debe apuntar al APK exacto cuyo SHA-256 se declara.
5. `sizeBytes` debe coincidir con el archivo servido.
6. Las notas deben ser reales y estar en ambos idiomas.
7. El APK debe provenir de `prod` release y estar firmado; nunca `debug` ni
   `app-prod-release-unsigned.apk`.

## Generación del checksum

Linux/macOS:

```bash
sha256sum JaquiSMS-1.0.0.apk
stat -c%s JaquiSMS-1.0.0.apk      # Linux
stat -f%z JaquiSMS-1.0.0.apk      # macOS
```

Windows PowerShell:

```powershell
Get-FileHash .\JaquiSMS-1.0.0.apk -Algorithm SHA256
(Get-Item .\JaquiSMS-1.0.0.apk).Length
```

Guardar también el hash en `JaquiSMS-<version>.apk.sha256` para verificación directa.

## Errores de validación frecuentes

| Mensaje | Causa |
| --- | --- |
| `downloadUrl host is not authorized` | Host distinto de la allowlist o falta HTTPS |
| `downloadUrl must point to an .apk file` | Ruta sin extensión `.apk` |
| `publishedAt must be an ISO UTC timestamp` | Fecha sin `Z` o con formato local |
| `sha256 must be 64 hexadecimal characters` | Hash truncado o con mayúsculas no hex |
| `Version must be semantic` | `1.0` o `v1.0.0` en lugar de `1.0.0` |
| `Unrecognized key` | Campo extra no admitido por `.strict()` |

Cuando la validación falla, la UI muestra «manifiesto inválido» y ofrece reintentar; nunca
improvisa un enlace.
