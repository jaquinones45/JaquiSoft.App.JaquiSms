# Cloudflare R2 — arquitectura de distribución

> **Estado:** documento de diseño. En esta fase **no se creó** ningún bucket, dominio,
> token ni regla de caché. La ejecución requiere autorización explícita del titular.

## Objetivo

Servir el APK y los manifiestos desde un origen estático, barato y cacheable, sin exponer
credenciales y sin acoplar la landing al backend.

## Recursos propuestos

| Recurso | Valor propuesto |
| --- | --- |
| Bucket | `jaquisoft-downloads` |
| Dominio público | `https://downloads.jaquisoft.com` |
| Prefijo del producto | `jaquisms/` |
| Origen de lectura | Cualquiera (archivos públicos por el dominio) |
| Escritura | Solo CI o máquina autorizada con token R2 |

> El dominio oficial definido en el prompt y en la configuración es
> **`downloads.jaquisoft.com`**. Cualquier documento o enlace con otra variante es un error.

## Estructura de objetos

```
jaquisoft-downloads/
└── jaquisms/
    ├── latest.json
    ├── releases.json
    └── releases/
        ├── 1.0.0/
        │   ├── JaquiSMS-1.0.0.apk
        │   ├── JaquiSMS-1.0.0.apk.sha256
        │   └── release-notes.json
        └── 1.1.0/
            ├── JaquiSMS-1.1.0.apk
            ├── JaquiSMS-1.1.0.apk.sha256
            └── release-notes.json
```

- Las versiones son ejemplos de estructura, no releases publicadas.
- Un prefijo `releases/<version>/` es inmutable una vez publicado.
- `latest.json` y `releases.json` sí se actualizan, siempre apuntando a objetos existentes.
- No se publican archivos inexistentes ni manifiestos que referencien APK aún no subidos.

## Configuración del bucket

1. Crear el bucket en la cuenta correcta de Cloudflare.
2. Mantener el listado público deshabilitado; solo se sirven objetos conocidos por el dominio.
3. Configurar un **dominio personalizado** `downloads.jaquisoft.com` con TLS.
4. No usar el endpoint `r2.dev` en producción para el dominio principal.
5. Definir CORS para el origen de la landing:

```json
[
  {
    "AllowedOrigins": ["https://jaquisms.jaquisoft.com"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag", "Content-Length"],
    "MaxAgeSeconds": 3600
  }
]
```

El `fetch` del manifiesto es una petición `GET` simple con `Accept: application/json`; no
requiere credenciales ni cabeceras personalizadas. Si se prueba desde `http://localhost:4173`,
añadir ese origen solo en un entorno de pruebas, nunca en producción.

## Cabeceras de caché

| Objeto | `Content-Type` | `Cache-Control` |
| --- | --- | --- |
| `latest.json` | `application/json` | `public, max-age=60, must-revalidate` |
| `releases.json` | `application/json` | `public, max-age=300` |
| `*.apk` | `application/vnd.android.package-archive` | `public, max-age=31536000, immutable` |
| `*.sha256` | `text/plain; charset=utf-8` | `public, max-age=31536000, immutable` |
| `release-notes.json` | `application/json` | `public, max-age=300` |

Reglas:

- El APK y su checksum nunca se sobrescriben; la URL cambia con la versión.
- El manifiesto debe reflejar una publicación en menos de un minuto tras la actualización.
- Si se usa una regla de caché de Cloudflare, excluir `latest.json` de cacheos largos.
- Tras publicar, purgar `latest.json` y `releases.json` si el proveedor lo requiere.

## Credenciales

- Crear un token R2 con permiso de escritura **solo** sobre `jaquisoft-downloads/jaquisms/`.
- Guardar el token en el gestor de secretos de CI, nunca en el repositorio.
- No crear claves con permisos de administración de la cuenta.
- No exponer el token en logs, artefactos ni variables `VITE_*`.
- Rotar el token si se sospecha exposición.

## Publicación manual (ejemplo, no ejecutado)

Con AWS CLI apuntando al endpoint S3 de R2:

```bash
export R2_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
export AWS_ACCESS_KEY_ID="<access-key>"
export AWS_SECRET_ACCESS_KEY="<secret>"

aws s3 cp JaquiSMS-1.0.0.apk \
  "s3://jaquisoft-downloads/jaquisms/releases/1.0.0/JaquiSMS-1.0.0.apk" \
  --endpoint-url "$R2_ENDPOINT" \
  --content-type "application/vnd.android.package-archive" \
  --cache-control "public, max-age=31536000, immutable"
```

Con `rclone`:

```bash
rclone copy JaquiSMS-1.0.0.apk r2:jaquisoft-downloads/jaquisms/releases/1.0.0/ \
  --header-upload "Cache-Control: public, max-age=31536000, immutable"
```

> Estos comandos son ilustrativos. No se ejecutaron y no deben usarse con un APK sin firmar.

## Orden de publicación

1. Subir el APK y su `.sha256`.
2. Subir `release-notes.json` si se usa.
3. Verificar el APK por HTTPS (tamaño y hash).
4. Actualizar `releases.json`.
5. Actualizar `latest.json`.
6. Purgar caché del manifiesto si aplica.
7. Comprobar la landing y la descarga en un Android real.

Si el paso 6 falla, la landing puede tardar hasta 60 s en ver la nueva versión; no se debe
editar el HTML para forzar el cambio.

## Seguridad

- R2 no almacena el keystore ni secretos de firma.
- El bucket no contiene credenciales, `.env`, bases de datos ni backups.
- Los objetos son públicos solo a través del dominio de descargas.
- No se habilita listado de bucket.
- Se recomienda WAF/rate limiting opcional en Cloudflare para el dominio de descargas.
- La CSP de Nginx permite `connect-src https://downloads.jaquisoft.com`. Verificar que
  coincida con el dominio real antes de desplegar.

## Verificación posterior

```bash
curl -sI https://downloads.jaquisoft.com/jaquisms/latest.json
curl -s https://downloads.jaquisoft.com/jaquisms/latest.json | head
```

Comprobar:

- `200 OK` y `Content-Type: application/json`.
- `Cache-Control` esperado.
- JSON válido y `downloadUrl` accesible.
- SHA-256 del APK descargado igual al publicado.

## Lista de verificación

- [ ] Autorización del titular para crear recursos.
- [ ] Bucket creado y dominio personalizado con TLS.
- [ ] CORS limitado al origen de la landing.
- [ ] Token de escritura mínimo y guardado en CI.
- [ ] Estructura `jaquisms/` creada.
- [ ] APK firmado y verificado antes de subir.
- [ ] Manifiestos validados contra el schema de la landing.
- [ ] Caché de manifiesto corta y de APK inmutable.
- [ ] Sin listado público ni secretos en el bucket.
