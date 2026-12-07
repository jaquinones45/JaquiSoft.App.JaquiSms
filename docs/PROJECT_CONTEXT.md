# Contexto del proyecto — JaquiSMS Landing

## Identidad

- **Producto:** JaquiSMS Gateway (JaquiSoft).
- **Proyecto:** `JaquiSoft.Landing.JaquiSMS`.
- **Tipo:** sitio público de producto, distribución de APK y documentación técnica.
- **Dominio previsto:** `https://jaquisms.jaquisoft.com` (no desplegado en esta fase).
- **Fecha de cierre de la fase 10.1:** 7 de diciembre de 2026.
- **Idiomas:** español (por defecto, sin prefijo) e inglés (`/en`).

## Propósito

El sitio cumple tres funciones y ninguna más:

1. **Explicar el producto** con información verificable: qué es el gateway, cómo funciona,
   qué requisitos tiene y qué límites reales presenta.
2. **Distribuir el APK oficial** cuando exista una publicación firmada y autorizada,
   mostrando versión, tamaño, fecha, requisitos, arquitecturas, SHA-256 y notas.
3. **Documentar la API** (`POST /sms/send`, autenticación, estados, webhooks, errores,
   límites) e **integraciones** (JaquiLead oficial y ejemplos Node.js, NestJS, Python).

No es un panel administrativo, no es una aplicación web de envío, no crea usuarios ni
dispositivos y no sustituye a la app Android ni al backend.

## Ecosistema

| Proyecto | Rol | Relación con la landing |
| --- | --- | --- |
| `JaquiSoft.Api.JaquiSMS` | Backend NestJS: API v1, dispositivos, API Keys, webhooks, sandbox. | Fuente de verdad del contrato documentado. No se modifica. |
| `JaquiSoft.Mobile.JaquiSMS` | App Android que envía SMS con la SIM del propietario. | Fuente de verdad de versión, SDK, flavors y firma. No se modifica. |
| `JaquiSoft.Landing.JaquiSMS` | Este sitio estático/prerenderizado. | Consume un manifiesto público de releases; no habla con la base de datos. |
| JaquiLead | Producto externo de JaquiSoft. | Integración oficial documentada; el proyecto JaquiLead no se modifica. |

## Audiencias

- **Desarrolladores** que evaluarán la API y necesitan ejemplos, errores e idempotencia.
- **Operadores** que instalarán el APK en un teléfono Android propio con SIM.
- **Integradores** que conectarán JaquiLead u otro sistema mediante webhooks.
- **Visitantes técnicos y comerciales** que buscan una visión honesta del producto.

## Alcance de la fase 10.1

Incluido:

- Sitio React + Vite + TypeScript strict, tema claro/oscuro/sistema, ES/EN.
- 20 rutas localizadas (40 páginas prerenderizadas) más `404.html`.
- Descarga basada exclusivamente en un manifiesto público validado con Zod.
- Documentación de API e integraciones con ejemplos ejecutables y ficticios.
- SEO técnico, accesibilidad WCAG AA, rendimiento medido, Docker y Nginx sin privilegios.
- Suite de pruebas unitarias, de componente y E2E con Playwright y axe.
- Documentación operativa para R2, firma Android, releases, Coolify y GitHub Actions.

Excluido deliberadamente:

- Backend nuevo o cambios en el backend existente.
- Panel administrativo web o CRUD de releases.
- Publicación real de APK, creación de recursos Cloudflare, cambios de DNS o despliegue.
- Autenticación de usuarios en la landing, pagos, analítica de terceros activa.
- Cualquier funcionalidad o métrica no verificable.

## Restricciones permanentes

- No se inventan versiones, enlaces, descargas, reseñas, calificaciones ni estadísticas.
- No se garantiza entrega de SMS ni permanencia del gateway en segundo plano.
- No se afirma que el envío sea gratuito o ilimitado.
- No se recomienda desactivar Google Play Protect ni se implementa instalación silenciosa.
- No se almacena el keystore en Git, R2 público ni en el frontend.
- No se agregan credenciales R2 a variables `VITE_*`; todas las variables del sitio son públicas.
- No se crean recursos Cloudflare ni se modifican DNS sin autorización explícita.
- No se genera ni reemplaza la clave de firma Android.
- No se modifica JaquiLead ni se crea otro backend.
- No se usa Next.js, Firebase ni un proveedor externo de SMS.

## Estados del producto (7 dic 2026)

| Elemento | Estado |
| --- | --- |
| Código del sitio | ✅ Implementado y verificado localmente. |
| Pruebas unitarias | ✅ 70/70 en 15 archivos. |
| Pruebas E2E | ✅ 28/28 (incluye axe y capturas). |
| Lighthouse móvil | ✅ Portada 98/100/96/100; descarga 98/100/96/100. |
| Manifiesto R2 real | ⏳ No publicado; el sitio muestra el estado «no disponible». |
| APK firmado | ⏳ No existe; solo hay `app-prod-release-unsigned.apk`. |
| Docker local | ⚠️ No verificable: Docker no está instalado en la máquina. |
| Despliegue Coolify/DNS | ⏳ No ejecutado, por restricción de la fase. |
| Validación en teléfono físico | ⏳ Pendiente de la fase Android. |

## Convenciones de honestidad

Cuando un dato no está confirmado se muestra como pendiente o no disponible. El botón de
descarga solo se habilita con un manifiesto válido y un `downloadUrl` HTTPS dentro de la
allowlist. La respuesta `HTTP 202` del backend significa **aceptado para procesamiento**,
nunca «SMS entregado»; la entrega se confirma por estado o webhook.
