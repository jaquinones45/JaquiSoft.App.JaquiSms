# Arquitectura — JaquiSMS Landing

## Resumen

Aplicación **React 19 + Vite 7 + TypeScript strict** que se compila como sitio estático
prerenderizado. No hay servidor Node en producción: Nginx sirve HTML pregenerado, assets y
`404.html`. Los datos dinámicos se limitan al manifiesto público de releases, consultado en
el navegador desde Cloudflare R2 (o el host configurado).

```
Navegador
  │  HTML prerenderizado + assets
  ▼
Nginx (contenedor no privilegiado, :8080)
  │  fetch HTTPS del manifiesto (solo si el visitante abre páginas de descarga/versiones)
  ▼
https://downloads.jaquisoft.com/jaquisms/latest.json
https://downloads.jaquisoft.com/jaquisms/releases.json
```

La landing **no** llama a la API de JaquiSMS en tiempo de ejecución, no usa cookies de
producto, no tiene sesión y no envía SMS.

## Stack

| Capa | Tecnología |
| --- | --- |
| UI | React 19.3, React DOM 19.3 |
| Build | Vite 7.3, TypeScript 5.9 (`strict`), `@vitejs/plugin-react` |
| Estilos | Tailwind CSS 4.2 (tokens CSS-first, `@theme inline`), `class-variance-authority`, `tailwind-merge` |
| Componentes | Patrón shadcn sobre Radix UI (accordion, dialog, dropdown, tabs, slot) y Lucide |
| Rutas | React Router 7.18 (`react-router-dom`) |
| Datos | TanStack Query 5.108 |
| Validación | Zod 4.6 (manifiesto de releases y entorno) |
| i18n | i18next 25 + react-i18next 16 (ES/EN, detección por ruta) |
| Animación | Motion 12 (respetando `prefers-reduced-motion`) |
| Código | `prism-react-renderer` 2.4 |
| QR | `qrcode.react` 4.2 |
| Pruebas | Vitest 3.2 + Testing Library; Playwright 1.58 + axe-core |
| Entrega | Docker multi-stage, `nginxinc/nginx-unprivileged:1.29-alpine` |

Versiones exactas en `package.json`. Node requerido `>=20`; verificado con Node 24.22 y
pnpm 9.15.9.

## Estructura

```
src/
  app/                 App, layout y providers (Query, tema, locale)
    router/routes.json Definición única de rutas + metadatos de sitemap
  components/
    layout/            Navbar, footer, selectores, SEO manager
    marketing/         Hero, features, how-it-works, developer tabs, CTA, phone mock
    download/          Botón, QR, información, checksum, notas, pasos, avisos
    documentation/     Layout de docs y bloques tipados
    ui/                Primitivas estilo shadcn
  config/env.ts        Lectura y validación de VITE_*
  hooks/               useRelease, useDevice, useCopy
  lib/                 i18n, rutas, SEO, formato, semver
  locales/{es,en}/     Namespaces JSON con paridad verificada
  pages/               Una página por familia de rutas
  schemas/release.ts   Contrato Zod del manifiesto
  services/            releaseService, analytics
  test/                Fixtures y render de pruebas (nunca en producción)
scripts/
  prerender.mjs        Render SSR de cada ruta localizada a HTML
  build-sitemap.mjs    Genera sitemap con alternates
  check-locales.mjs    Paridad de claves ES/EN
  inject-font-preload.mjs  Añade preload de las fuentes variables
```

## Renderizado y rutas

- `src/app/router/routes.json` es la fuente única de rutas, `prerender`, `changefreq` y
  `priority`.
- `pnpm build` ejecuta, en orden: `typecheck` → `sitemap` → `build:client` → `build:ssr` →
  `prerender` → `preload`.
- El prerender genera **40 páginas** (20 rutas × ES/EN) y `404.html`, e inyecta en cada HTML
  `<title>`, descripción, canonical, `hreflang` es/en/x-default, Open Graph, Twitter Card y
  JSON-LD cuando aplica.
- Las rutas ES viven en la raíz; las EN bajo `/en`. `pathForLocale` centraliza la
  transformación y `LanguageSelector` conserva pathname y query al cambiar de idioma.
- `/releases/:version` es dinámica: Nginx la resuelve a `index.html` y el cliente busca la
  versión en el historial. No se prerenderiza ni se incluye en el sitemap porque las
  versiones cambian sin rebuild.
- Rutas desconocidas devuelven `404.html` con `noindex, nofollow`.

## Capa de datos de releases

```
useLatestRelease / useReleaseHistory
        │ TanStack Query (staleTime 5 min, gcTime 30 min)
        ▼
createDefaultReleaseService()
        │ fetch no-cache + timeout 8 s + AbortSignal
        ▼
createReleaseManifestSchema(allowedHosts)
        │ host HTTPS permitido + ruta .apk + sha256 + estado
        ▼
ReleaseManifest (tipado) | { kind: 'unavailable' } | ReleaseServiceError
```

- `404` en el manifiesto se interpreta como **no hay publicación**, no como error.
- JSON inválido, schema inválido, HTTP distinto de 2xx, timeout o red se exponen como
  `ReleaseServiceError` con código.
- El botón de descarga solo enlaza releases `available` o `deprecated`; `withdrawn` se
  bloquea y se explica.
- El QueryClient usa `retry: 1`, `retryOnMount: false` y `refetchOnWindowFocus: false` para
  evitar bucles de reintento al montar/desmontar componentes de descarga.
- Detalle completo en [DOWNLOAD_ARCHITECTURE.md](DOWNLOAD_ARCHITECTURE.md) y
  [RELEASE_MANIFEST.md](RELEASE_MANIFEST.md).

## i18n

- Español por defecto; inglés bajo prefijo.
- 11 namespaces (`common`, `home`, `downloads`, `releases`, `docs`, `integrations`, `faq`,
  `support`, `legal`, `notfound`, `seo`).
- `scripts/check-locales.mjs` falla si las claves no coinciden entre idiomas.
- Los textos legales están redactados como plantilla y no incluyen datos societarios no
  verificados.

## Tema

- Tokens en `src/styles/index.css`; modo oscuro por clase `dark` en `<html>`.
- Un script inline mínimo en `index.html` aplica el tema antes del primer paint para evitar
  flash; su hash SHA-256 está autorizado en la CSP.
- Preferencia `light | dark | system` persistida en `localStorage` (`jaquisms-theme`).

## SEO

- HTML semántico, un `h1` por página, jerarquía de encabezados corregida.
- Metadatos por ruta y por locale; canonical autorreferente.
- `SoftwareApplication` en portada/descarga y `FAQPage` en `/faq`, sin valoraciones ni
  aggregateRating inventados.
- `robots.txt`, `sitemap.xml` con `xhtml:link`, imagen OG real 1200×630.
- Prerender para que el contenido exista sin JavaScript.

## Rendimiento

- Fuentes variables locales con `font-display: swap`, subset latin y `preload` inyectado en
  los 41 HTML.
- Reveal animado solo con `transform` (sin `opacity`), para no retrasar el LCP.
- Un único bundle de aplicación generado por Vite; el contenido crítico ya está en el HTML
  prerenderizado, por lo que la hidratación no bloquea el primer render visible.
- Assets con hash y caché larga; HTML sin caché.
- Resultados medidos en [SEO.md](SEO.md) y `docs/lighthouse/`.

## Seguridad de entrega

- CSP sin `unsafe-inline` para scripts: solo `'self'` y el hash del boot de tema.
- `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`,
  `Permissions-Policy`, COOP/CORP.
- Contenedor Nginx sin privilegios (UID 101), puerto 8080, healthcheck propio.
- Sin secretos en el repositorio ni en variables `VITE_*`.

## Decisiones y límites conocidos

1. **Sin Next.js:** el prerender propio cubre el requisito SEO sin introducir un runtime
   Node en producción.
2. **Sin backend en la landing:** el manifiesto estático desacopla la distribución del API y
   permite cachear el APK en CDN.
3. **Dominio API pendiente de unificar:** el valor por defecto de la landing es
   `https://api.jaquisms.jaquisoft.com/api/v1`, mientras el flavor `prod` de Android usa
   literalmente `https://jaquisms.api.jaquaisoft.com/` (con una «a» adicional en el host).
   Debe decidirse un único host antes del despliegue;
   no se modificó Android en esta fase.
4. **Manifiesto real ausente:** sin recursos R2, el sitio muestra el estado no disponible y
   no hay enlace de descarga. Es el comportamiento correcto, no un fallo.
5. **Docker no verificable localmente:** la imagen está definida, pero no se ejecutó porque
   Docker no está instalado en la máquina de desarrollo.

## Comandos

```bash
pnpm install
pnpm dev            # Vite en desarrollo
pnpm build          # typecheck + sitemap + client + ssr + prerender + preload
pnpm preview        # sirve dist en :4173
pnpm test           # Vitest
pnpm test:e2e       # Playwright (requiere preview o webServer)
pnpm lint
pnpm check:locales
```
