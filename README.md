# 🛸 Rick & Morty Explorer — Technical Challenge

Desarrollo frontend para el desafío técnico de **Frontend Developer (Next.js)** en Conexa. Una aplicación web interactiva y paginada que permite explorar personajes del universo de Rick & Morty en dos paneles independientes, filtrarlos por nombre, y analizar en una vista comparativa qué episodios tienen en exclusiva y cuáles comparten.

![Screenshot de la app: dos secciones de personajes con Rick Sanchez y Abadango Cluster Princess seleccionados](docs/screenshot.png)

## 🔗 Demo en Vivo y Repositorio

- **🌐 Deploy en Producción:** [https://conexa-rick-and-morty-challenge.vercel.app/](https://conexa-rick-and-morty-challenge.vercel.app/)_
- **💻 Repositorio:** [GitHub - vickycabrera/conexa-rick-and-morty-challenge](https://github.com/vickycabrera/conexa-rick-and-morty-challenge)

---

## 🛠️ Stack Tecnológico

- **Framework:** Next.js 16 (App Router con arquitectura CSR enfocada en interactividad) + TypeScript
- **Estado Async & Cache:** TanStack React Query (v5)
- **Estilos & UI:** Tailwind CSS v4
- **Testing:** Jest + React Testing Library (Unitarios) | Playwright (E2E)
- **Calidad de Código:** ESLint + Prettier (con `prettier-plugin-tailwindcss`)
- **API:** [Rick and Morty API](https://rickandmortyapi.com/) (REST)

---

## 🚀 Quickstart (Desarrollo Local)

```bash
# 1. Clonar el repositorio e instalar dependencias
git clone [https://github.com/vickycabrera/conexa-rick-and-morty-challenge.git](https://github.com/vickycabrera/conexa-rick-and-morty-challenge.git)
npm install

# 2. Levantar el servidor de desarrollo
npm run dev        # Disponible en http://localhost:3000
```

### 📋 Scripts Disponibles

| Comando                   | Descripción                                                       |
| ------------------------- | ----------------------------------------------------------------- |
| `npm run dev`             | Inicia el entorno de desarrollo local                             |
| `npm run build`           | Genera el build optimizado para producción                        |
| `npm run test`            | Ejecuta la suite de tests unitarios (Jest + RTL)                  |
| `npm run test:watch`      | Corre los tests unitarios en modo interactivo                     |
| `npm run test:e2e`        | Ejecuta los tests end-to-end (Playwright, levanta el server solo) |
| `npm run lint` / `format` | Auditoría de código con ESLint y formateo con Prettier            |

---

## 🎯 Cumplimiento de la Consigna y Validaciones

- **Secciones Independientes (Character #1 y #2):** Dos listados paginados que operan de forma totalmente aislada, cada uno con su propio input de búsqueda por nombre (con _debounce_ de 400ms) y su propia navegación de páginas.
- **Componentización:** Cada personaje se renderiza en una tarjeta (`CharacterCard`) que expone visualmente su avatar, nombre, y un indicador de estado con punto de color (`StatusDot`) junto a su especie, optimizado para no truncar textos largos como _"unknown"_.
- **Validación Estricta de Intersección:** Se respetó a rajatabla el request de negocio: el panel inferior de episodios **no se renderiza en el DOM** hasta que el usuario haya seleccionado explícitamente un personaje en el Panel #1 **y** en el Panel #2. Mientras falte uno, la interfaz instruye al usuario a completar la selección.
- **Algoritmo de 3 Columnas:** Al tener ambos seleccionados, se procesa en memoria la intersección y diferencia de sus apariciones:
  1. _Character #1 - Only Episodes:_ Exclusivos del primer personaje.
  2. _Character #1 & #2 - Shared Episodes:_ Intersección exacta donde coinciden ambos.
  3. _Character #2 - Only Episodes:_ Exclusivos del segundo personaje.

---

## ⭐ Características Plus (Nice to Have)

- **🖥️ UI/UX Responsiva y Adaptativa:** En escritorio (`lg+`), la aplicación se ajusta al viewport sin scroll global; cada panel gestiona su propio scroll interno. En dispositivos móviles, cada sección se transforma en un **acordeón nativo (`<details>`)** que se colapsa automáticamente al elegir un personaje, maximizando el espacio para ver los episodios sin hacer scroll infinito.
- **🔗 Estado Sincronizado en URL:** Toda la sesión (páginas actuales, términos de búsqueda y personajes seleccionados) se serializa de forma optimizada en los _query parameters_ (`?char1=1&char2=2&page1=2&q2=summer`), permitiendo compartir enlaces exactos sin recargas de servidor ni condiciones de carrera.
- **🛡️ Resiliencia contra Rate Limiting (HTTP 429):** Avatares con `unoptimized` para que cada request de imagen salga directo del navegador (no de un proxy propio), lazy loading nativo vía `IntersectionObserver` (`LazyImage`) para no disparar toda una página de avatares a la vez, backoff progresivo en el cliente de red ante 429, y cancelación de requests obsoletas con `AbortSignal` (React Query) cuando una búsqueda o paginación queda vieja antes de resolver.
- **♿ Accesibilidad Integral (a11y):** Uso estricto de semántica HTML (`h1`-`h3`, `<button>`, `<details>`), atributos ARIA dinámicos (`aria-pressed`, `aria-hidden`) y regiones notificadoras discretas para lectores de pantalla (`aria-live="polite"` + `sr-only`).
- **🧪 Cobertura de Testing End-to-End:** Además de los unitarios, se incluyó una suite con Playwright que prueba flujos críticos de usuario e intersección de datos contra la API real.

---

## 🏗️ Arquitectura y Toma de Decisiones

Para este proyecto se adoptó deliberadamente una arquitectura **CSR (Client-Side Rendering)** con Next.js App Router y TanStack React Query. Al evaluar los requerimientos del producto, se priorizó la fluidez en interacciones de alta frecuencia (búsquedas por nombre, paginación veloz y comparaciones inmediatas) por sobre el renderizado en servidor, al no existir dependencias de SEO ni claves secretas que ocultar en un backend.

> 📘 **Para una lectura exhaustiva sobre la arquitectura:** Consulta el documento dedicado donde se fundamenta en detalle la elección de CSR, los patrones de diseño (Repository, Container/Presentational), la resolución de concurrencia y rate limiting, y la metodología de desarrollo asistida con inteligencia artificial:  
> **👉 [Leer la Bitácora de Arquitectura y Decisiones Técnicas ->](./docs/TECHNICAL_DEEP_DIVE.md)**
