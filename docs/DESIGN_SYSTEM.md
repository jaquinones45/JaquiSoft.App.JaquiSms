# Sistema de diseño — JaquiSMS Landing

## Principios

1. **Claridad técnica:** el producto se entiende leyendo, no adivinando. Sin métricas
   infladas ni promesas de entrega.
2. **Confianza sobria:** azul-violeta como acento, superficies limpias, bordes definidos y
   sombras contenidas. Nada de decoración que compita con el contenido.
3. **Accesibilidad primero:** contraste AA, foco visible, navegación por teclado, jerarquía
   semántica y movimiento reducido.
4. **Consistencia ES/EN:** mismos componentes y longitudes controladas en ambos idiomas.

## Paleta

Los valores exigidos se conservan como base. Se añadieron dos tokens de **texto** para
alcanzar contraste AA sin alterar los rellenos de marca.

### Tema claro

| Token | Valor | Uso |
| --- | --- | --- |
| `--background` | `#F8FAFC` | Fondo de página |
| `--surface` | `#FFFFFF` | Tarjetas y navbar |
| `--surface-muted` | `#F1F5F9` | Bloques secundarios |
| `--foreground` | `#0F172A` | Texto principal |
| `--muted-foreground` | `#55657E` | Texto secundario (AA sobre fondo) |
| `--border` | `#E2E8F0` | Bordes por defecto |
| `--primary` | `#635BFF` | Botones y acentos de marca |
| `--primary-hover` | `#5149E0` | Hover de botón primario |
| `--primary-text` | `#574EE8` | Texto/iconos de marca sobre claro |
| `--primary-soft` | `#A5B4FC` | Degradados y detalles |
| `--success` | `#16A34A` | Indicadores de éxito |
| `--success-text` | `#166534` | Texto de éxito sobre claro |
| `--warning` | `#B45309` | Texto de advertencia |
| `--warning-accent` | `#F59E0B` | Acento de advertencia |
| `--error` | `#DC2626` | Errores |
| `--code-bg` | `#0F172A` | Fondo de bloques de código |

### Tema oscuro

| Token | Valor | Nota |
| --- | --- | --- |
| `--background` | `#090E1C` | Fondo exigido |
| `--surface` | `#141D30` | Superficie exigida |
| `--surface-muted` | `#0F1729` | Variante de superficie |
| `--foreground` | `#F8FAFC` | Texto exigido |
| `--border` | `#253149` | Borde exigido |
| `--primary` | `#7C74FF` | Variante del `#635BFF` para brillo sobre oscuro |
| `--primary-text` | `#B4BDFF` | Texto de marca AA sobre oscuro |
| `--success` | `#22C55E` | Variante visible del verde base |
| `--success-text` | `#4ADE80` | Texto de éxito AA |
| `--warning` | `#FBBF24` | Advertencia sobre oscuro |
| `--error` | `#F87171` | Error sobre oscuro |
| `--code-bg` | `#0B1223` | Código ligeramente más oscuro que la superficie |

### Regla de uso

- `text-primary` se reserva para rellenos; para **texto e iconos** se usa
  `text-primary-text`. La misma regla aplica a `text-success` → `text-success-text`.
- El color nunca es el único portador de significado: los estados llevan texto e icono.

## Tipografía

| Rol | Fuente | Detalle |
| --- | --- | --- |
| Display / títulos | Space Grotesk Variable | `letter-spacing: -0.02em`, `text-wrap: balance` |
| Cuerpo / UI | Inter Variable | `font-feature-settings: cv02, cv03, cv04, cv11` |
| Código | Mono del sistema | Cascadia, JetBrains Mono, Menlo, Consolas |

Ambas fuentes se sirven localmente con `@fontsource-variable`, subset latin, `swap` y
`preload`. Escala principal: `text-xs` a `text-6xl`; H1 de portada `4xl → 5xl → 6xl` según
viewport; cuerpo `base/lg` con `leading-relaxed`.

## Espaciado, radios y sombras

- Contenedor: `.container-page` con máximo `80rem` y padding lateral `1rem / 1.5rem / 2rem`.
- Ritmo vertical: secciones `py-16`–`py-24`; tarjetas `p-5`–`p-8`.
- Radios: `0.375rem` (xs) a `1.5rem` (2xl); tarjetas en `1rem`–`1.25rem`.
- Sombras: `soft` para tarjetas, `lift` para elementos flotantes, `glow` para acentos de
  marca. No se usan sombras duras ni neumorfismo.

## Componentes

| Componente | Origen | Notas |
| --- | --- | --- |
| `Button` | cva + Radix Slot | Variantes `primary`, `secondary`, `outline`, `ghost`, `link`, `success`; tamaños `sm/md/lg/icon`; soporta `asChild` para enlaces |
| `Card` / `.surface-card` | propio | Superficie, borde y sombra consistentes |
| `Accordion` | Radix | FAQ y solución de problemas; animación 200 ms |
| `Tabs` | Radix | Ejemplos cURL/JS/TS/NestJS/Python/PHP |
| `DropdownMenu` | Radix | Tema e idioma |
| `Alert` | propio | Variantes info/success/warning/error con icono |
| `Badge` | propio | Estados de release y etiquetas |
| `CodeBlock` | prism-react-renderer | Números de línea, botón copiar, `min-w-0` para evitar overflow |
| `PhoneMock` | propio | Maqueta conceptual rotulada; no es una captura real |
| `Reveal` | Motion | Solo `transform`; desactivado con movimiento reducido |

## Patrones de página

- **Hero:** badge de estado, H1, subtítulo, CTA de descarga y documentación, metadatos de la
  última release real y tres garantías verificables.
- **Features / cómo funciona:** cuatro pasos con lista semántica `ol > li`.
- **Desarrolladores:** tabs de lenguaje con ejemplos validados, aviso de que `202` no es
  entrega y credenciales ficticias.
- **Descarga:** estado del manifiesto, tarjeta de release, checksum copiable, QR, notas y
  doce pasos de instalación.
- **Documentación:** navegación lateral, bloques tipados (`p`, `h2`, `list`, `code`, `note`,
  `table`) y enlaces entre páginas.
- **Legal:** texto plantilla, sin datos societarios inventados.

## Movimiento

- Duración 150–520 ms, curvas suaves (`cubic-bezier(0.22, 1, 0.36, 1)`).
- `prefers-reduced-motion: reduce` elimina animaciones y scroll suave.
- El reveal no anima opacidad para no penalizar LCP ni producir falsos positivos de
  contraste en axe.

## Accesibilidad

- Objetivo WCAG 2.1 AA; verificado con axe en 6 vistas E2E y Lighthouse Accessibility 100.
- Skip link al contenido principal, landmarks (`header`, `nav`, `main`, `footer`), un `h1`
  por página y orden de encabezados correcto.
- Foco visible con anillo `--ring` y offset de 2 px.
- Controles con nombre accesible: el selector de idioma usa texto `sr-only` + locale visible;
  los iconos decorativos llevan `aria-hidden`.
- Formularios inexistentes por diseño; no hay campos que validar.
- Enlaces externos con `rel="noreferrer noopener"`.
- Textos alternativos descriptivos; la maqueta del teléfono se anuncia como conceptual.

## Responsive

Breakpoints Tailwind: `sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`. Verificado sin
desbordamiento horizontal en 360, 390, 768, 1024, 1440 y 1920 px, en ambos temas.

## Voz y copy

- Español neutro con tuteo profesional; inglés directo.
- Se dice «aceptado para procesamiento» para `202`, nunca «entregado».
- Se distingue «dispositivo conectado» de «SMS enviado» y «SMS entregado».
- No se usan superlativos, cifras de clientes, reseñas ni promesas de disponibilidad.
- La maqueta del teléfono y los ejemplos de credenciales se rotulan como ilustrativos.
