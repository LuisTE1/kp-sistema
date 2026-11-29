# K&P — reglas del proyecto

K&P es una distribuidora de agua de mesa en Nasca, Perú. Hoy es una página
pública; luego crecerá a un sistema de pedidos. Este archivo es la única
fuente de reglas para agentes (`CLAUDE.md` solo lo importa).

## Producto

- **Interfaz en español** (`lang="es-PE"`), siempre. Sin textos en inglés
  visibles para el usuario.
- **Mobile-first**: se diseña y prueba primero en pantalla de teléfono; el
  escritorio es una ampliación.
- Mayúscula solo en la primera palabra de títulos y botones (español, no
  Title Case).
- **Dinero en céntimos**: siempre enteros (`S/ 12,50` = `1250`). Nunca
  `float`. Se formatea solo al mostrarlo, con
  `Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" })`.

## Regla de negocio: los clientes son de la empresa

Los clientes pertenecen a K&P. Un repartidor o vendedor **no es dueño** de
ningún cliente: solo está asignado a pedidos y gana comisión por ellos. El
código y el modelo de datos futuros no deben ligar un cliente a un
repartidor o vendedor. (Todavía no se define modelo de datos.)

## Arquitectura

- Rutas con App Router y grupos: `src/app/(public)` es la página pública;
  `src/app/(app)` está vacío y reservado para el sistema futuro.
- La lógica vive en **módulos** dentro de `src/modules/<nombre>`.
  - Cada módulo es profundo: interfaz pequeña, mucho comportamiento detrás.
  - Expone todo por un único `index.ts`; nadie importa sus archivos
    internos desde fuera.
  - Solo se crea un módulo si pasa la prueba de borrado (si lo quitas, la
    complejidad reaparece en varios lugares). No crear módulos "por si
    acaso".
  - Las dependencias entran por parámetro y las funciones devuelven
    resultados en vez de producir efectos ocultos.
  - Una costura (seam) solo se introduce cuando algo realmente varía
    a través de ella.
- Vocabulario: módulo, interfaz, implementación, profundidad, costura,
  adaptador. No usar "componente", "servicio" o "boundary" para estas ideas.

## Reglas de trabajo

- **No instalar librerías sin preguntar antes.** Aplica a dependencias y a
  devDependencies. Gestor de paquetes: **npm**.
- **"Terminado" = lint, typecheck y pruebas pasan**
  (`npm run lint`, `npm run typecheck`, `npm test`). No declarar una tarea
  terminada sin haberlos corrido.
- **Nunca commitear `.env.local` ni secretos.** Solo `.env.example`, con los
  valores vacíos.
- **La página no guarda datos personales todavía.** No agregar formularios,
  cookies de seguimiento ni almacenamiento de datos de personas sin acordarlo
  primero.
- **Node 22.18 o superior** (`engines` en `package.json`). El build ejecuta
  `scripts/assert-env.mjs`, que importa un `.ts` con la carga directa de
  TypeScript de Node (sin flags desde 22.18). No agregar `"type": "module"`:
  el aviso "Reparsing as ES module" del build es esperado.
- `NEXT_PUBLIC_WHATSAPP` (solo dígitos con código de país, p. ej.
  `51987654321`) es obligatoria: el build de producción falla si falta; en
  desarrollo se muestra un error claro.

## Guías de interfaz (Web Interface Guidelines)

- Accesibilidad: skip link, `:focus-visible` visible (nunca `outline-none`
  sin reemplazo), `<a>` para navegar y `<button>` para acciones, `alt` en
  imágenes, `aria-label` en botones solo con ícono.
- Nunca bloquear el zoom (`user-scalable=no`, `maximum-scale=1`).
- Respetar `prefers-reduced-motion`; animar solo `transform`/`opacity`;
  nunca `transition: all`.
- Imágenes con `width` y `height` (o `next/image`).
- `touch-action: manipulation` y áreas táctiles amplias.
- Fechas y números con `Intl.*`, nunca formatos escritos a mano.
- `translate="no"` en la marca "K&P".
- Puntos suspensivos con `…`, y espacio sin salto en cifras y marca.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
