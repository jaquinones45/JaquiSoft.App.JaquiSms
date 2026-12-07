# JaquiSMS Landing

Sitio oficial de JaquiSMS Gateway: producto, descarga del APK, historial de versiones,
documentación de la API e integraciones.

- **Stack:** React 19 · Vite 7 · TypeScript strict · Tailwind CSS 4 · React Router 7 ·
  TanStack Query · Zod · i18next (ES/EN) · Vitest · Playwright.
- **Entrega:** sitio prerenderizado servido por Nginx sin privilegios en Docker (puerto 8080).
- **Dominio propuesto:** `https://jaquisms.jaquisoft.com` (pendiente de DNS y despliegue).

## Comandos

```bash
pnpm install
pnpm dev            # desarrollo
pnpm build          # typecheck + sitemap + client + ssr + prerender + preload
pnpm preview        # servir dist en :4173
pnpm test           # Vitest
pnpm test:e2e       # Playwright
pnpm lint
pnpm typecheck
pnpm check:locales
```

## Estado verificado (7 dic 2026)

- 70/70 pruebas unitarias en 15 archivos.
- 28/28 E2E en 7 specs, incluido axe en 6 vistas.
- ESLint sin warnings y TypeScript sin errores.
- Lighthouse móvil: portada 98/100/96/100; descarga 98/100/96/100.
- 40 páginas prerenderizadas + 404 y sitemap de 40 URLs.

La descarga **no está disponible**: no existe APK firmado ni manifiesto R2. El sitio muestra
el estado real y no publica enlaces ficticios. Docker no está instalado en la máquina de
desarrollo, por lo que la imagen no se ejecutó localmente.

## Documentación

- [Contexto](docs/PROJECT_CONTEXT.md)
- [Arquitectura](docs/ARCHITECTURE.md)
- [Sistema de diseño](docs/DESIGN_SYSTEM.md)
- [Arquitectura de descargas](docs/DOWNLOAD_ARCHITECTURE.md)
- [Manifiesto de releases](docs/RELEASE_MANIFEST.md)
- [Guía de publicación del APK](docs/APK_RELEASE_GUIDE.md)
- [Firma Android](docs/ANDROID_SIGNING.md)
- [Cloudflare R2](docs/CLOUDFLARE_R2_SETUP.md)
- [GitHub Actions (propuesta)](docs/GITHUB_ACTIONS_RELEASE.md)
- [Despliegue Coolify](docs/COOLIFY_DEPLOYMENT.md)
- [SEO](docs/SEO.md)
- [Seguridad](docs/SECURITY.md)
- [Pruebas](docs/TESTING.md)
- [Informe de la fase 10.1](docs/PHASE_10_1_REPORT.md)

## Variables

Ver `.env.example`. Todas las variables `VITE_*` son públicas. El manifiesto y el APK se
sirven desde `https://downloads.jaquisoft.com`; las credenciales de escritura de R2 solo deben
existir en CI.

## Restricciones

Sin Next.js, Firebase ni backend adicional. No se publican APKs sin autorización ni se crean
recursos Cloudflare, DNS o despliegues automáticamente. No se garantiza entrega de SMS ni
permanencia del gateway en segundo plano. No se almacena el keystore en Git, R2 público ni en
el frontend.
