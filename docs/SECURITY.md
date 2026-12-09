# Seguridad del sitio

## Alcance

Este documento cubre la landing estática: entrega, cabeceras, validación del manifiesto,
manejo de secretos y límites. No sustituye la seguridad del backend ni de la app Android.

## Principios

1. La landing no tiene autenticación, base de datos ni sesión; su superficie de ataque debe
   ser mínima.
2. Todo dato que entra por el manifiesto se valida con un schema estricto antes de usarse.
3. No hay secretos en el frontend ni en variables `VITE_*`; todas son públicas.
4. No se debilita la CSP con `unsafe-inline` indiscriminado.
5. No se inventan contactos, datos legales ni enlaces.

## Cabeceras HTTP

`nginx.conf` aplica:

| Cabecera | Valor |
| --- | --- |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Cross-Origin-Resource-Policy` | `same-origin` |
| `Content-Security-Policy` | Ver abajo |
| `server_tokens` | `off` |

### CSP

```
default-src 'self';
script-src 'self' 'sha256-+cdOf3QaHL1WIJ58ge08vf5sxqn0zPtTZ3uGcjFyqO0=';
style-src 'self';
style-src-attr 'unsafe-inline';
img-src 'self' data:;
font-src 'self';
connect-src 'self' https://downloads.jaquisoft.com https://*.r2.dev;
manifest-src 'self';
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none'
```

- El único script inline permitido es el boot de tema de `index.html`; su hash SHA-256 está
  autorizado. Si el script cambia, **hay que recalcular el hash**.
- No se permite `unsafe-eval` ni scripts de terceros.
- `style-src-attr 'unsafe-inline'` permite los atributos `style` que Motion y Radix aplican
  en tiempo de ejecución; los elementos `<style>` siguen restringidos por `style-src 'self'`.
- `connect-src` admite el dominio de descargas y `https://*.r2.dev`, la URL pública temporal
  del bucket mientras no exista dominio personalizado (opción B). Cuando se configure
  `downloads.jaquisoft.com`, eliminar el comodín.
- Las fuentes y los assets se sirven desde el propio origen.

> **HTTPS obligatorio en producción.** Se retiró `upgrade-insecure-requests` porque rompía
> los entornos de prueba servidos por HTTP (el navegador intentaba cargar los assets por
> HTTPS y fallaba el certificado). En producción se debe terminar TLS en Coolify/proxy y
> servir el sitio por HTTPS; las URLs de assets son relativas, por lo que no hay contenido
> mixto.

## Validación del manifiesto

- Zod `.strict()`: rechaza campos desconocidos.
- `downloadUrl`: HTTPS obligatorio, host en allowlist, ruta `.apk`.
- `sha256`: 64 hexadecimales.
- `publishedAt`: ISO UTC.
- `status`: solo permite `available`, `deprecated`, `withdrawn`.
- `withdrawn` bloquea la descarga.
- Timeout de 8 s y cancelación por `AbortSignal`.
- La UI no interpreta HTML del manifiesto.

## Secretos

- No hay claves de API, tokens ni contraseñas en el repositorio.
- Las credenciales R2 viven solo en CI o en la máquina autorizada.
- El keystore Android no se guarda en Git, R2 público ni en la landing.
- `VITE_*` se considera público; nunca debe contener secretos.
- La analítica está desactivada por defecto y solo empuja eventos a `window.dataLayer`; no
  envía datos a un tercero sin un contenedor configurado.

## Datos personales

- La landing no crea cuentas ni recoge formularios.
- Solo se persiste la preferencia de tema en `localStorage`.
- No se usan cookies de producto ni píxeles de terceros.
- Los textos legales son plantilla y no incluyen NIT, dirección ni correo inventados.
- El canal público es el sitio corporativo; no se publica un correo no verificado.

## Cadena de suministro

- Versiones exactas en `package.json` y lockfile de pnpm.
- Dependencias de UI auditables (Radix, Lucide, TanStack, Zod, i18next).
- Sin CDNs de scripts, sin Google Fonts remoto y sin telemetría obligatoria.
- `pnpm install --frozen-lockfile` en Docker.
- Recomendado: ejecutar `pnpm audit` y actualizar de forma controlada antes de cada release.

## Contenedor

- Nginx sin privilegios (`USER 101`), escucha en 8080.
- Sin shell interactiva en runtime, sin montajes de secretos.
- `HEALTHCHECK` propio contra `/health`.
- La imagen se reconstruye desde el lockfile; no se copian `node_modules` del host.

## Riesgos conocidos y pendientes

| Riesgo | Estado |
| --- | --- |
| Manifiesto ausente en producción | ⏳ Esperado hasta publicar R2; la UI falla de forma segura |
| CSP no probada en Nginx real | ⚠️ Requiere build con Docker |
| Host de API inconsistente entre landing y Android | ⚠️ Decidir antes del despliegue |
| Sin `pnpm audit` ejecutado en esta fase | ⏳ Recomendado antes de release |
| Sin WAF/rate limit en descargas | ⏳ Opcional; evaluar en Cloudflare |
| Sin política de divulgación de vulnerabilidades publicada | ⏳ Pendiente del titular |

## Reporte de vulnerabilidades

No se inventó un canal de seguridad. Cuando el titular defina un correo o formulario
verificado, debe publicarse aquí y en la página de soporte, sin exponer datos no confirmados.

## Checklist previo a producción

- [ ] CSP validada en el contenedor (consola sin violaciones).
- [ ] Hash del script de tema recalculado si cambió el HTML.
- [ ] Cabeceras verificadas con `curl -I`.
- [ ] Allowlist de descargas coincide con el dominio real.
- [ ] Manifiesto real validado y APK firmado verificado.
- [ ] Sin secretos en el bundle (`grep` de cadenas sensibles).
- [ ] `pnpm audit` revisado.
- [ ] DNS y TLS bajo control del titular.
- [ ] Canal de seguridad definido antes de anunciarlo.
