# Arquitectura de descargas

## Objetivo

Entregar el APK oficial de JaquiSMS sin acoplar la landing al backend ni inventar enlaces.
La landing **solo** muestra un botón de descarga cuando un manifiesto público válido lo
autoriza. Si no hay manifiesto, el sitio comunica el estado real y no ofrece archivos.

## Topología

```
Cloudflare R2 (bucket privado de escritura, lectura pública por dominio)
  jaquisoft-downloads
    ├── jaquisms/latest.json          ← manifiesto de la última release
    ├── jaquisms/releases.json        ← historial
    └── jaquisms/releases/<version>/
          ├── JaquiSMS-<version>.apk
          ├── JaquiSMS-<version>.apk.sha256
          └── release-notes.json
        │
        ▼ HTTPS (solo lectura)
https://downloads.jaquisoft.com
        │
        ▼ fetch desde el navegador
Landing (React + TanStack Query + Zod)
```

- El bucket y el dominio están **previstos**; no se crearon recursos Cloudflare en esta fase.
- Las credenciales de escritura de R2 nunca llegan al navegador ni a variables `VITE_*`.
  Solo se usarán en CI o en el flujo manual de publicación.
- El sitio no conoce la base de datos de JaquiSMS ni consulta el estado de dispositivos.

## Contrato del manifiesto

`latest.json` es un objeto `ReleaseManifest`; `releases.json` es `{ "releases": [...] }`.
El schema es **estricto** (`.strict()`): una propiedad desconocida invalida el documento.
Reglas principales:

| Campo | Regla |
| --- | --- |
| `version` | Semver `X.Y.Z` con sufijo opcional |
| `versionCode` | Entero positivo; debe crecer con cada publicación |
| `channel` | `stable` \| `beta` |
| `status` | `available` \| `deprecated` \| `withdrawn` |
| `publishedAt` | ISO 8601 UTC terminado en `Z` |
| `minAndroidVersion` | Texto corto, p. ej. `8.0` |
| `minSdk` | Entero 21–99 (JaquiSMS usa 26) |
| `sizeBytes` | Entero positivo |
| `downloadUrl` | HTTPS, host en allowlist, ruta terminada en `.apk` |
| `sha256` | 64 caracteres hexadecimales |
| `architectures` | Al menos una de `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`, `universal` |
| `releaseNotes` | `{ es: string[], en: string[] }` |

Detalle y ejemplos en [RELEASE_MANIFEST.md](RELEASE_MANIFEST.md).

## Flujo de lectura

1. `useLatestRelease` / `useReleaseHistory` crean el servicio con la configuración pública.
2. `fetch` usa `Accept: application/json`, `cache: 'no-cache'` y un timeout de 8 s con
   `AbortController`.
3. `404` significa «sin publicación» → `{ kind: 'unavailable' }`.
4. JSON inválido, schema inválido, error HTTP o red → `ReleaseServiceError` con código.
5. TanStack Query mantiene `staleTime` de 5 minutos y `gcTime` de 30 minutos.
6. La UI decide el estado visible; nunca hay enlaces de descarga hardcodeados.

## Estados de interfaz

| Situación | UI |
| --- | --- |
| Cargando | Botón deshabilitado con spinner y texto de carga |
| Sin manifiesto (`404`) | Botón deshabilitado y mensaje exacto «La aplicación todavía no está disponible para descarga.» |
| Error de red / offline | Botón «Reintentar» y mensaje de conexión; enlace a `latest.json` |
| JSON o schema inválido | Botón «Reintentar» y mensaje de manifiesto inválido |
| `status: withdrawn` | Sin enlace; nota de retirada |
| `status: deprecated` | Enlace disponible con advertencia de versión anterior |
| `status: available` | Enlace directo al APK + versión y canal |

La página de descarga también incluye:

- Tarjeta de release: versión, versionCode, canal, fecha, tamaño, Android mínimo, SDK,
  arquitecturas y SHA-256.
- Copia del checksum con confirmación visual y comando de verificación por sistema.
- QR al `downloadUrl` real (no a una URL ficticia).
- Notas de la versión en el idioma activo.
- Doce pasos de instalación y avisos de seguridad.
- Aviso de dispositivo: en Android se prioriza el botón; en escritorio se muestra el QR y se
  sugiere abrir el enlace en el teléfono. **No se bloquea por User-Agent**; el contenido y la
  descarga son accesibles en cualquier dispositivo.

## Caché

| Recurso | Política prevista |
| --- | --- |
| `latest.json` | `Cache-Control: public, max-age=60, must-revalidate` (o `no-cache`) |
| `releases.json` | `public, max-age=300` |
| `*.apk` y `*.sha256` | `public, max-age=31536000, immutable`; nunca se sobrescribe |
| HTML de la landing | `no-cache` desde Nginx |
| Assets con hash | `max-age=31536000, immutable` |

La landing no cachea el manifiesto en el service worker (no hay service worker). El
navegador puede reutilizar la respuesta dentro de la ventana de TanStack Query.

## Seguridad

- Solo se aceptan descargas HTTPS desde hosts de `VITE_DOWNLOAD_ALLOWED_HOSTS`
  (por defecto `downloads.jaquisoft.com`; en la opción B, el host `pub-<hash>.r2.dev`).
- La ruta debe terminar en `.apk`; se rechazan `javascript:`, `data:` y otros esquemas.
- La UI no ejecuta contenido del manifiesto como HTML.
- El SHA-256 se muestra para verificación manual; la landing no calcula el hash del APK.
- El APK publicado debe estar firmado con la clave de release y nunca ser un build `debug`.
- No se publican keystores, contraseñas ni credenciales R2 en el frontend.
- Los enlaces externos usan `rel="noreferrer noopener"`.
- CSP limita `connect-src` al dominio de descargas, al host temporal `*.r2.dev` y `'self'`.

## Publicación de una release (resumen)

1. Compilar `prod` release firmado; verificar `versionName`/`versionCode`.
2. Calcular SHA-256 y tamaño en bytes.
3. Subir el APK a una ruta nueva `releases/<version>/` (nunca sobrescribir).
4. Subir `.sha256` y actualizar `latest.json` y `releases.json`.
5. Invalidar la caché del manifiesto (60 s como máximo) y comprobar el sitio.
6. Conservar la versión anterior al menos hasta que la nueva esté verificada.

Procedimiento completo en [APK_RELEASE_GUIDE.md](APK_RELEASE_GUIDE.md) y
[CLOUDFLARE_R2_SETUP.md](CLOUDFLARE_R2_SETUP.md).

## Estado real (7 dic 2026)

- No existe manifiesto publicado; la UI muestra el mensaje de no disponibilidad.
- No existe APK firmado; el artefacto Android actual es
  `app-prod-release-unsigned.apk` y no debe distribuirse.
- El bucket `jaquisoft-downloads` y el dominio `downloads.jaquisoft.com` son parte del
  diseño, no recursos creados. Se adoptó la opción B temporal (URL `r2.dev`) para no mover
  los nameservers de Hostinger; la CSP y las variables de build ya la soportan.
- Las pruebas E2E cubren manifiesto válido, 404, JSON inválido, error de servidor y modo
  offline mediante intercepción de red; nunca descargan un APK real.
