# Pruebas

## Resumen real (7 dic 2026)

| Suite | Resultado |
| --- | --- |
| TypeScript (`tsc --noEmit`) | ✅ Sin errores |
| ESLint (`--max-warnings 0`) | ✅ Sin warnings |
| Vitest | ✅ **70/70** en 15 archivos |
| Playwright E2E | ✅ **28/28** en 7 specs |
| axe-core (E2E) | ✅ 6 vistas sin violaciones |
| Paridad de locales | ✅ ES/EN con las mismas claves |
| Lighthouse móvil | ✅ 98/100/96/100 y 98/100/96/100 |

## Unitarias y de componente (Vitest)

Cubren:

- Schema del manifiesto y allowlist de descargas (`release.test.ts`, 12).
- Servicio de releases: 404, HTTP, JSON inválido, schema inválido, timeout y red.
- Formato de bytes/fechas y semver.
- i18n: idioma por ruta y claves.
- Rutas localizadas y helpers.
- Botón de descarga, QR, tarjeta de release, bloque de código, FAQ, hero, navbar,
  selectores de idioma y tema.

Comandos:

```bash
pnpm test            # una pasada
pnpm test:watch      # modo interactivo
pnpm typecheck
pnpm lint
pnpm check:locales
```

## E2E (Playwright)

| Spec | Pruebas | Cobertura |
| --- | --- | --- |
| `home.spec.ts` | 3 | Portada, navegación ES/EN, CTA |
| `download.spec.ts` | 5 | Release válida, 404, JSON inválido, error de servidor, sin red |
| `docs.spec.ts` | 3 | Navegación y endpoint, documentación EN, integraciones |
| `releases.spec.ts` | 2 | Historial y detalle; versión retirada sin descarga |
| `a11y.spec.ts` | 6 | axe en `/`, `/download`, `/releases`, `/docs`, `/faq` e `/integrations` |
| `responsive.spec.ts` | 7 | Sin overflow en 360/390/768/1024/1440/1920 y tema persistente |
| `visual-capture.spec.ts` | 2 | Capturas reales de portada y de descarga/docs |

Los E2E usan `tests/e2e/fixtures.ts` para interceptar el manifiesto. **Ninguna prueba
descarga un APK real ni contacta R2.**

Comandos:

```bash
pnpm build
pnpm preview          # :4173
pnpm test:e2e
```

`playwright.config.ts` usa `webServer` con `reuseExistingServer`, 2 workers en local y 1 en
CI, timeout de 60 s y expect de 10 s. `a11y.spec.ts` emula `prefers-reduced-motion` y espera
las animaciones finitas antes de ejecutar axe.

## Accesibilidad

- axe sobre 6 vistas (`/`, `/download`, `/releases`, `/docs`, `/faq`, `/integrations`),
  sin violaciones.
- Lighthouse Accessibility 100 en portada y descarga.
- Revisión manual de foco, skip link, nombres accesibles y orden de encabezados.
- Contraste corregido con tokens `primary-text` y `success-text`.

## Capturas y evidencia

`docs/screenshots/` contiene 15 PNG reales:

- Portada en 360, 390, 768, 1024, 1440 y 1920 px, en claro y oscuro.
- Descarga en 1440 px, claro y oscuro.
- Documentación `send-sms` en claro.

`docs/lighthouse/` contiene los JSON de Lighthouse 13.7 para portada y descarga en móvil.

## Qué no se pudo probar

| Elemento | Motivo |
| --- | --- |
| Docker build/run | Docker no instalado en la máquina |
| Nginx y CSP reales | Dependen del contenedor |
| Despliegue Coolify y TLS | No autorizado en esta fase |
| Descarga de APK real | No existe APK firmado ni manifiesto |
| Instalación en teléfono físico | Pendiente de la fase Android |
| R2/CORS reales | Recursos no creados |
| OAuth y envío de SMS | Fuera del alcance de la landing |

Estos puntos se reportan como pendientes; no se simularon resultados.

## Criterios de aceptación de pruebas

- 0 fallos en unitarias y E2E.
- 0 warnings de ESLint y 0 errores de TypeScript.
- Paridad de claves ES/EN.
- Sin desbordamiento horizontal en los anchos auditados.
- Sin violaciones de axe.
- Lighthouse ≥ 90 en rendimiento y 95 en el resto para las páginas medidas.

## Reproducción limpia

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm check:locales
pnpm test
pnpm build
pnpm preview &
pnpm test:e2e
```
