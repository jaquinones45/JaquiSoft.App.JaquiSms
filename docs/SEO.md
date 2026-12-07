# SEO técnico

## Objetivo

Que cada página tenga contenido rastreable sin JavaScript, metadatos correctos por idioma y
una estructura semántica clara, sin recurrir a datos inventados.

## Implementación

| Elemento | Estado |
| --- | --- |
| HTML prerenderizado | ✅ 40 páginas (20 rutas × ES/EN) + `404.html` |
| Título y descripción por ruta e idioma | ✅ Namespace `seo` |
| Canonical autorreferente | ✅ `https://jaquisms.jaquisoft.com/...` |
| `hreflang` es / en / x-default | ✅ En HTML y sitemap |
| Open Graph y Twitter Card | ✅ Imagen real 1200×630 |
| JSON-LD | ✅ `SoftwareApplication` en portada/descarga; `FAQPage` en `/faq` |
| Sitemap | ✅ 40 URLs con alternates |
| `robots.txt` | ✅ Indexación permitida; 404 con `noindex, nofollow` |
| Favicon y manifest | ✅ `favicon.svg`, `site.webmanifest` |
| Encabezados | ✅ Un `h1` por página, jerarquía corregida |

### Flujo de metadatos

- En build, `scripts/prerender.mjs` renderiza cada ruta y reemplaza `<!--seo-->` por el bloque
  generado por `renderSeoHead`.
- En navegación cliente, `SeoManager` actualiza `<title>`, descripción, canonical,
  alternates, Open Graph, Twitter Card y JSON-LD sin recargar.
- `escapeHtml` y `safeJsonLd` evitan inyección en atributos y en el bloque JSON-LD.

### Rutas y prioridad

`src/app/router/routes.json` define `changefreq` y `priority`:

| Ruta | Prioridad |
| --- | --- |
| `/` | 1.0 |
| `/download` | 0.9 |
| `/releases`, `/docs`, `/integrations` | 0.8 |
| Docs específicos, JaquiLead | 0.6–0.7 |
| FAQ, soporte | 0.5–0.6 |
| Privacidad, términos | 0.3 |

## Resultados reales (Lighthouse 13.7, móvil)

Auditorías ejecutadas el **7 dic 2026** contra `http://localhost:4173` con Chrome headless.
Evidencia completa en `docs/lighthouse/home-mobile.json` y
`docs/lighthouse/download-mobile.json`.

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | --- | --- | --- | --- |
| `/` | **99** | **100** | **96** | **100** |
| `/download` | **100** | **100** | **96** | **100** |

Métricas de la portada: FCP 0.8 s, LCP 0.8 s, TBT 150 ms, CLS 0, Speed Index 2.2 s.
Descarga: FCP 0.8 s, LCP 0.8 s, TBT 150 ms, CLS 0.005, Speed Index 1.8 s.

### Por qué Buenas prácticas es 96

La auditoría `errors-in-console` falla porque el entorno local no tiene publicado
`https://downloads.jaquisoft.com/jaquisms/latest.json`; el `fetch` genera un error de red en
consola. No es un problema de SEO ni de seguridad. Cuando exista el manifiesto real, esa
auditoría debería pasar a 1. No se silenciaron los errores para inflar la puntuación.

## Comandos

```bash
pnpm build
pnpm preview
pnpm dlx lighthouse http://localhost:4173/ \
  --only-categories=performance,accessibility,best-practices,seo \
  --preset=desktop --output=json --output-path=./lh.json
```

Para móvil, omitir `--preset=desktop` o usar `--form-factor=mobile` con throttling por
defecto. Los JSON guardados corresponden a la auditoría móvil.

## Limitaciones conocidas

1. `/releases/:version` se renderiza en cliente: no se prerenderiza ni aparece en el sitemap.
   Es una decisión para evitar rebuilds por cada versión. El canonical y los metadatos se
   aplican al navegar.
2. El dominio final debe confirmarse en producción; el canonical usa
   `https://jaquisms.jaquisoft.com`.
3. No hay `aggregateRating`, reseñas ni cifras de usuarios porque no existen datos
   verificables.
4. La imagen OG es fija; no se genera una por versión.
5. El sitemap usa la fecha de build como `lastmod`; no hay CMS que aporte fechas por página.

## Checklist de publicación SEO

- [ ] Dominio y TLS activos.
- [ ] `VITE_APP_URL` coincide con el dominio real (rebuild si cambia).
- [ ] `sitemap.xml` accesible y con 40 URLs.
- [ ] `robots.txt` accesible y sin bloqueos accidentales.
- [ ] Canonical y `hreflang` verificados en ES y EN.
- [ ] Imagen OG accesible por HTTPS.
- [ ] 404 devuelve estado 404 y `noindex`.
- [ ] Rich Results Test sin errores para `SoftwareApplication` y `FAQPage`.
- [ ] Search Console y Bing Webmaster Tools dados de alta (manual).
- [ ] Lighthouse repetido contra el dominio real.
