# Informe de la fase 10.1 — Landing oficial, distribución APK y documentación

**Fecha:** 7 de diciembre de 2026
**Proyecto:** `JaquiSoft.Landing.JaquiSMS`
**Estado:** implementación local completada; distribución y despliegue pendientes de
autorización y de recursos externos.

---

## 1. Resumen ejecutivo

Se creó el sitio oficial de JaquiSMS Gateway en React 19 + Vite 7 + TypeScript strict, con
tema claro/oscuro/sistema, español e inglés, 20 rutas localizadas (40 páginas
prerenderizadas), documentación de API e integraciones, y una página de descarga que solo
habilita el APK cuando un manifiesto público validado lo autoriza.

Verificación real: **70/70** pruebas unitarias, **28/28** E2E, ESLint sin warnings,
TypeScript sin errores, Lighthouse móvil **98/100/96/100** en portada y **98/100/96/100** en
descarga.

La distribución no está activa: no existe APK firmado, keystore, manifiesto publicado,
bucket R2 ni despliegue. El sitio muestra correctamente «La aplicación todavía no está
disponible para descarga.» y ningún enlace ficticio.

## 2. Arquitectura

- SPA React con prerender propio: `build:client` → `build:ssr` → `prerender.mjs` → sitemap y
  preload.
- Nginx sin privilegios sirve HTML estático en el puerto 8080; no hay Node en runtime.
- Los datos de releases se leen en el navegador desde R2 mediante TanStack Query y se validan
  con Zod (`.strict()`, allowlist HTTPS, `.apk`, SHA-256, estados).
- i18n por ruta: ES en raíz, EN bajo `/en`; 11 namespaces con paridad comprobada.
- SEO por página: canonical, hreflang, OG/Twitter, JSON-LD y sitemap.
- CSP con hash para el único script inline (boot de tema), sin `unsafe-inline`.

Detalle: [ARCHITECTURE.md](ARCHITECTURE.md).

## 3. Repositorios inspeccionados

| Repositorio | Uso | Modificado |
| --- | --- | --- |
| `JaquiSoft.Api.JaquiSMS` | Contratos de API, estados, webhooks, idempotencia | No |
| `JaquiSoft.Mobile.JaquiSMS` | `build.gradle.kts`, flavors, versión, firma, APK generado | No |
| JaquiLead (documentación) | Integración oficial | No |
| `JaquiSoft.Landing.JaquiSMS` | Nuevo sitio de esta fase | Sí |

Se respetó la restricción de no crear otro backend ni modificar JaquiLead.

## 4. Archivos creados

Proyecto nuevo con configuración, código, pruebas y documentación. Los grupos principales:

- Configuración: `package.json`, `pnpm-lock.yaml`, `vite.config.ts`, `tsconfig*.json`,
  `eslint.config.js`, `playwright.config.ts`, `vitest.config.ts`, `.env.example`,
  `Dockerfile`, `nginx.conf`, `index.html`.
- Aplicación: `src/app`, `src/components`, `src/config`, `src/hooks`, `src/lib`, `src/pages`,
  `src/schemas`, `src/services`, `src/styles`, `src/types`, `src/locales/{es,en}`.
- Scripts: `prerender.mjs`, `build-sitemap.mjs`, `check-locales.mjs`,
  `inject-font-preload.mjs`.
- Estáticos: `favicon.svg`, `robots.txt`, `site.webmanifest`,
  `images/og-default.png` (1200×630).
- Pruebas: `src/**/*.test.*` y `tests/e2e/*.spec.ts`.
- Evidencia: `docs/screenshots/` (15 PNG) y `docs/lighthouse/` (2 JSON).
- Documentación: los 14 documentos de `docs/` listados en el punto 22.

No se versionó ningún keystore, secreto ni APK.

## 5. Dependencias

- React 19.3, React DOM 19.3, React Router 7.18.
- Vite 7.3, TypeScript 5.9, Tailwind CSS 4.2, Radix UI, Lucide, cva, tailwind-merge.
- TanStack Query 5.108, Zod 4.6, i18next 25 / react-i18next 16.
- Motion 12, prism-react-renderer 2.4, qrcode.react 4.2.
- Vitest 3.2, Testing Library, Playwright 1.58, axe-core 4.14.
- Node ≥ 20 (verificado con 24.22), pnpm 9.15.9.

No se añadió Next.js, Firebase ni proveedores externos de SMS.

## 6. Rutas

ES en la raíz y EN bajo `/en`:

`/`, `/download`, `/releases`, `/releases/:version`, `/docs`,
`/docs/{getting-started,authentication,send-sms,message-status,webhooks,errors,rate-limits}`,
`/integrations`, `/integrations/{jaquilead,nodejs,nestjs,python}`, `/faq`, `/support`,
`/privacy`, `/terms` y 404.

20 rutas × 2 idiomas = **40 páginas prerenderizadas** + `404.html`. El sitemap contiene 40
URLs con alternates.

## 7. Componentes

- Layout: navbar sticky, menú móvil, footer, skip link, selectores de tema e idioma,
  `SeoManager`.
- Marketing: hero, características, cómo funciona, sección para desarrolladores con tabs
  cURL/JS/TS/NestJS/Python/PHP, integraciones, casos de uso, CTA, FAQ, maqueta de teléfono
  rotulada como conceptual.
- Descarga: `DownloadButton`, `DownloadQRCode`, `ReleaseInformation`, `ReleaseNotes`,
  `ChecksumVerification`, `InstallSteps`, `DeviceNotice`, tarjeta de release.
- Documentación: layout con navegación lateral y bloques tipados.
- UI: botón, tarjeta, badge, alerta, acordeón, tabs, dropdown, separador.

## 8. Diseño visual

Paleta exigida con ajustes de contraste: `#635BFF` primario (claro) y `#7C74FF` en oscuro;
fondos `#F8FAFC`/`#090E1C`; superficies `#FFFFFF`/`#141D30`; bordes `#E2E8F0`/`#253149`;
texto `#0F172A`/`#F8FAFC`; éxito `#16A34A` con variante visible en oscuro. Space Grotesk para
títulos e Inter para cuerpo. Se añadieron tokens `primary-text` y `success-text` para AA.

Detalle: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

## 9. Capturas reales

`docs/screenshots/` contiene 15 capturas generadas con Playwright contra el build real:

- Portada a 360, 390, 768, 1024, 1440 y 1920 px, en claro y oscuro.
- Descarga a 1440 px, en claro y oscuro.
- Documentación `send-sms` en claro.

No se incluyeron capturas inventadas ni de dispositivos físicos.

## 10. Configuración R2

Documentada, **no ejecutada**. Bucket propuesto `jaquisoft-downloads`, dominio
`https://downloads.jaquisoft.com`, prefijo `jaquisms/`, rutas inmutables por versión,
CORS limitado al origen de la landing, manifiesto con caché corta y APK con caché inmutable.
Sin credenciales en el frontend; escritura solo desde CI o máquina autorizada.

Detalle: [CLOUDFLARE_R2_SETUP.md](CLOUDFLARE_R2_SETUP.md).

## 11. Configuración APK

- Paquete `com.jaquisoft.jaquisms`; flavors `dev`, `staging`, `prod`.
- `versionName 1.0.0`, `versionCode 1`, `minSdk 26`, `targetSdk 35`, `compileSdk 35`.
- APK actual: `app-prod-release-unsigned.apk`.
- No existe APK firmado ni keystore.
- La landing jamás enlazará un APK debug o unsigned.

Detalle: [APK_RELEASE_GUIDE.md](APK_RELEASE_GUIDE.md).

## 12. Configuración de firma

No se generó ni reemplazó ninguna clave. Se documentó `keytool`, `keystore.properties`
(ignorado por Git), compilación `prod` release, verificación con `apksigner`, custodia,
backups, rotación e incidentes.

Detalle: [ANDROID_SIGNING.md](ANDROID_SIGNING.md).

## 13. Configuración Coolify

Dockerfile multi-stage y Nginx preparados: usuario 101, puerto 8080, healthcheck `/health`,
cabeceras de seguridad, gzip y caché. Aplicación Coolify, dominio, TLS y DNS **no**
configurados; auto-deploy desactivado por diseño.

Detalle: [COOLIFY_DEPLOYMENT.md](COOLIFY_DEPLOYMENT.md).

## 14. Variables de entorno

Exactamente las diez del prompt:

```env
VITE_APP_NAME=JaquiSMS
VITE_APP_URL=https://jaquisms.jaquisoft.com
VITE_API_BASE_URL=https://api.jaquisms.jaquisoft.com/api/v1
VITE_RELEASE_MANIFEST_URL=https://downloads.jaquisoft.com/jaquisms/latest.json
VITE_RELEASE_HISTORY_URL=https://downloads.jaquisoft.com/jaquisms/releases.json
VITE_DOWNLOAD_ALLOWED_HOSTS=downloads.jaquisoft.com
VITE_JAQUILEAD_URL=https://jaquilead.jaquisoft.com
VITE_COMPANY_URL=https://jaquisoft.com
VITE_DEFAULT_LOCALE=es
VITE_ANALYTICS_ENABLED=false
```

Todas son públicas. Se eliminó una variable extra de correo que se había añadido durante el
desarrollo para no inventar un contacto y para respetar la lista exacta. El Dockerfile acepta
las diez como build args.

## 15. Resultados de pruebas

| Prueba | Resultado |
| --- | --- |
| `pnpm typecheck` | ✅ 0 errores |
| `pnpm lint` | ✅ 0 warnings |
| `pnpm test` | ✅ 70/70 (15 archivos) |
| `pnpm test:e2e` | ✅ 28/28 (7 specs) |
| `check:locales` | ✅ Paridad ES/EN |
| axe | ✅ 6 vistas sin violaciones |

Los E2E cubren release válida, 404, manifiesto inválido, error de servidor, offline,
responsive en 6 anchos, tema persistente, navegación ES/EN, docs, releases y accesibilidad.
Detalle: [TESTING.md](TESTING.md).

## 16. Resultados de compilación

- `pnpm build` (typecheck + sitemap + client + SSR + prerender + preload): ✅.
- 40 páginas + 404 generadas; 41 HTML con preload de fuentes.
- Sitemap con 40 URLs.
- Imagen OG 1200×630 generada y verificada.
- Docker: **no ejecutado**; Docker no está instalado en la máquina (`docker: command not
  found`). La imagen no se validó localmente.

## 17. Auditoría SEO

Lighthouse 13.7 móvil (7 dic 2026, `http://localhost:4173`):

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | --- | --- | --- | --- |
| `/` | 98 | 100 | 96 | 100 |
| `/download` | 98 | 100 | 96 | 100 |

Portada: FCP 0.8 s, LCP 0.8 s, TBT 150 ms, CLS 0. Descarga: FCP/LCP 0.8 s, TBT 150 ms,
CLS 0.005.

Buenas prácticas 96 por `errors-in-console`: el manifiesto R2 no existe en el entorno local.
No se ocultó el error. Evidencia en `docs/lighthouse/` y [SEO.md](SEO.md).

## 18. Auditoría de accesibilidad

- Lighthouse Accessibility **100** en portada y descarga.
- axe sin violaciones en 6 vistas.
- Skip link, landmarks, foco visible, nombres accesibles y jerarquía de encabezados.
- Contraste corregido con tokens de texto; selector de idioma con nombre accesible estable.
- Movimiento reducido respetado; animaciones finitas esperadas antes de axe.

## 19. Bloqueos

| Bloqueo | Impacto |
| --- | --- |
| No existe APK firmado | No hay descarga real |
| No existe keystore | No se puede firmar |
| No hay bucket/dominio R2 | No hay manifiesto ni APK servido |
| Docker no instalado | Imagen no verificada localmente |
| Sin despliegue ni DNS | El sitio no está público |
| Host de API inconsistente | Landing usa `api.jaquisms.jaquisoft.com`; Android prod usa `jaquisms.api.jaquaisoft.com` |
| Sin teléfono físico | Instalación y descarga no validadas en hardware |
| Sin correo verificado | Soporte remite al sitio corporativo, sin inventar contacto |

## 20. Configuraciones manuales

1. Crear bucket `jaquisoft-downloads`, dominio `downloads.jaquisoft.com`, CORS y token.
2. Generar y custodiar el keystore de release fuera del repositorio.
3. Compilar y firmar el APK `prod`; verificar con `apksigner`.
4. Publicar APK, checksum y manifiestos; validar la landing.
5. Crear el recurso Coolify, configurar puerto 8080, `/health`, TLS y DNS autorizado.
6. Unificar el host de la API entre landing y Android.
7. Definir un canal de contacto/seguridad verificado antes de publicarlo.
8. Registrar el sitio en Search Console/Bing (opcional).
9. Ejecutar `docker build` y verificar CSP/Nginx en un entorno con Docker.
10. Aprobar y configurar GitHub Actions si se desea automatizar (propuesta no instalada).

## 21. URL final propuesta

**https://jaquisms.jaquisoft.com**.

No está desplegada ni tiene DNS configurado en esta fase.

## 22. Estado real de disponibilidad de descarga

**No disponible.** No existe manifiesto publicado ni APK firmado. La página de descarga
muestra el texto exacto «La aplicación todavía no está disponible para descarga.», el botón
permanece deshabilitado y no hay enlaces ficticios. El QR y el checksum solo aparecen con una
release válida. La disponibilidad cambiará únicamente después de firmar el APK y publicar
`latest.json`/`releases.json` en R2.

---

**Fin de la fase 10.1.** No se inició la fase 11.
