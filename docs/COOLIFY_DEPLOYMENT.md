# Despliegue en Coolify

> **Estado:** preparado, no ejecutado. No se creó la aplicación en Coolify, no se configuró
> DNS y no se activó auto-deploy.

## Arquitectura

Un único contenedor Nginx sin privilegios sirve el sitio estático prerenderizado en el puerto
**8080**. Coolify actúa como reverse proxy y termina TLS para el dominio propuesto
`https://jaquisms.jaquisoft.com`.

```
Internet → Coolify (TLS, proxy) → contenedor landing:8080 → Nginx → dist/
```

No hay base de datos, Redis, worker ni proceso Node en runtime.

## Dockerfile

- Etapa `build`: `node:24-alpine`, Corepack + pnpm 9.15.9, `pnpm install --frozen-lockfile`,
  `pnpm build`.
- Etapa `runtime`: `nginxinc/nginx-unprivileged:1.29-alpine`, `USER 101`.
- Puerto expuesto: `8080`.
- `HEALTHCHECK` cada 30 s contra `http://127.0.0.1:8080/health`.
- Build args opcionales para las diez variables `VITE_*`; si quedan vacías, se usan los
  valores por defecto compilados en `src/config/env.ts`.

## Creación del recurso

1. En Coolify, crear un recurso **Dockerfile** desde el repositorio del proyecto, con
   contexto en `JaquiSoft.Landing.JaquiSMS/`.
2. Puerto del contenedor: `8080`.
3. Health check HTTP: `GET /health`, esperando `200` y cuerpo `ok`.
4. Dominio: `jaquisms.jaquisoft.com`.
5. TLS: gestionado por Coolify/Let's Encrypt.
6. Desactivar auto-deploy; los despliegues se harán manualmente tras revisar el build.
7. No modificar DNS desde Coolify; el registro lo gestiona el titular.

## Variables

Todas son **públicas** y se incorporan en tiempo de build. Coolify debe pasarlas como
`build args`; no son secretos y no deben tratarse como tales.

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

Si se dejan vacías, el sitio funciona con los valores por defecto del código, que coinciden
con los anteriores. Cambiar una variable exige **rebuild**, porque Vite las incrusta en el
bundle.

> **Descargas por r2.dev (opción B, vigente).** Mientras no exista dominio personalizado,
> sustituir las tres variables de release por la URL pública del bucket, con el hash que
> muestre R2: `VITE_RELEASE_MANIFEST_URL=https://pub-<hash>.r2.dev/jaquisms/latest.json`,
> `VITE_RELEASE_HISTORY_URL=https://pub-<hash>.r2.dev/jaquisms/releases.json` y
> `VITE_DOWNLOAD_ALLOWED_HOSTS=pub-<hash>.r2.dev`. La CSP ya permite `https://*.r2.dev`;
> no hay que tocar Nginx. Requiere rebuild para que el HTML prerenderizado use el host.

### Cómo cargar las variables R2 en Coolify

El APK no se despliega en Coolify: se publica a R2 desde la máquina del titular con
`publish-r2-release.mjs`. Coolify solo aloja la landing y necesita conocer el host público
del bucket.

1. Application → **Environment Variables** → **Add**.
2. Nombre y valor de cada variable de release.
3. **Build time**: *Available during build* (obligatorio; Vite las incrusta).
   **Runtime**: *Not available in the container* (no se leen al arrancar).
4. Guardar y **Deploy**. Un *Restart* no basta: al cambiar una variable de build, Coolify
   recompila la imagen.
5. Verificar que el Dockerfile declare los `ARG` correspondientes; ya existen en
   `Dockerfile` líneas 15-17. Si falta el `ARG`, Coolify recibe la variable pero Docker la
   descarta y el build usa los valores por defecto de `env.ts`.

En **Developer view** se puede pegar el bloque completo:

```dotenv
# coolify: runtime=false
VITE_RELEASE_MANIFEST_URL=https://pub-<hash>.r2.dev/jaquisms/latest.json
# coolify: runtime=false
VITE_RELEASE_HISTORY_URL=https://pub-<hash>.r2.dev/jaquisms/releases.json
# coolify: runtime=false
VITE_DOWNLOAD_ALLOWED_HOSTS=pub-<hash>.r2.dev
```

Sustituir `<hash>` por el valor real de R2 antes de guardar; con el marcador el manifiesto
no responde y la página muestra «no disponible». Estas variables son públicas (quedan en el
bundle), pero el token de escritura R2 **no** se configura en Coolify: solo lo usa el script
de publicación en local.

> El host de la API debe unificarse antes de desplegar: la landing usa
> `api.jaquisms.jaquisoft.com` y el flavor `prod` de Android usa
> `jaquisms.api.jaquaisoft.com`. Es una discrepancia detectada, no corregida en esta fase.

## Healthcheck

- `GET /health` devuelve `200 ok` desde Nginx, sin consultar la API ni R2.
- Es independiente de que exista un manifiesto de releases.
- Coolify puede usar ese endpoint como health check del contenedor.

## Cabeceras y caché

`nginx.conf` define:

- CSP con hash del script inline de tema (sin `unsafe-inline` para scripts).
- `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`,
  `Permissions-Policy`, COOP/CORP.
- `gzip` para HTML, CSS, JS, JSON, XML, SVG y WOFF2.
- HTML sin caché, assets con hash un año, `sitemap.xml` y `robots.txt` una hora.
- `404.html` para rutas desconocidas; `/releases/:version` se resuelve con `index.html`.

## Verificación tras desplegar

```bash
curl -sI https://jaquisms.jaquisoft.com/health
curl -s https://jaquisms.jaquisoft.com/health
curl -sI https://jaquisms.jaquisoft.com/
curl -sI https://jaquisms.jaquisoft.com/en/docs/send-sms
```

Comprobar:

- `/health` responde `200` y `ok`.
- `/` y `/en` cargan con el idioma correcto.
- Una ruta profunda prerenderizada devuelve su HTML, no un 404.
- Una ruta inexistente devuelve la página 404 con estado 404.
- Las cabeceras de seguridad están presentes.
- El HTML prerenderizado de `/download` contiene el host público real:
  `curl -s https://jaquisms.jaquisoft.com/download | grep -o 'pub-[a-z0-9]*\.r2\.dev'`.
- El botón de descarga muestra «no disponible» mientras no exista manifiesto.

## Rollback

Coolify permite redesplegar una imagen o commit anterior. Como el sitio es estático, el
rollback no afecta datos. Si se publicó una release defectuosa, el rollback de la landing no
basta: hay que actualizar el manifiesto en R2 y marcar la versión como `withdrawn`.

## Limitaciones

- Docker no está instalado en la máquina de desarrollo; la imagen no se construyó ni ejecutó
  localmente.
- No se validó el despliegue en Coolify ni el certificado TLS.
- No se creó DNS.
- El auto-deploy permanece desactivado por diseño.

## Checklist

- [ ] Autorización para desplegar.
- [ ] Repositorio accesible por Coolify.
- [ ] Recurso Dockerfile con contexto correcto.
- [ ] Puerto 8080 y health check `/health`.
- [ ] Variables de build revisadas.
- [ ] Variables R2 marcadas como build time y con el host `pub-<hash>.r2.dev` real.
- [ ] Dominio y TLS configurados.
- [ ] DNS apuntando al servidor (autorizado).
- [ ] Cabeceras verificadas con `curl`.
- [ ] Descarga y manifiesto comprobados.
- [ ] Auto-deploy desactivado.
