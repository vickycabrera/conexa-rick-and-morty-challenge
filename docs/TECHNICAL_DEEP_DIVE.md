# 🏛️ Bitácora de Arquitectura y Decisiones Técnicas

Este documento detalla las justificaciones de ingeniería, patrones de diseño y estrategias de optimización implementadas en el desarrollo del **Rick & Morty Explorer**, así como la metodología de trabajo adoptada para el challenge.

---

## 1. Arquitectura: Por qué Client-Side Rendering (CSR)

Al iniciar el desarrollo con Next.js App Router, se realizó un análisis arquitectónico sobre la estrategia de renderizado óptima. Se decidió estructurar la aplicación en torno a **CSR (Client-Side Rendering)** potenciado por TanStack React Query por las siguientes razones técnicas:

- **Naturaleza altamente interactiva de la interfaz:** La aplicación es fundamentalmente una herramienta de exploración en tiempo real. Filtrar personajes mediante un input de búsqueda con _debounce_, paginar entre catálogos y seleccionar tarjetas para desencadenar cálculos de intersección son operaciones que exigen una respuesta instantánea en la UI. Gestionar este estado de forma local en el navegador evita _roundtrips_ al servidor y recargas de layout en cada evento.
- **Ausencia de requerimientos SEO:** Por el propósito de la herramienta (un explorador comparativo interno), la indexación en motores de búsqueda es irrelevante. Pagar el costo computacional del renderizado en servidor (SSR) no aportaría ningún beneficio de negocio.
- **Innecesario ocultamiento de credenciales:** La API de Rick and Morty (`rickandmortyapi.com`) es un servicio REST público y abierto que no requiere autenticación, tokens ni API Keys. No existe ninguna razón de seguridad para intermediar las peticiones mediante un backend propio o Server Components.
- **Optimización de Caché en Sesión:** En lugar de depender de un caché estático en un servidor de Node, **TanStack React Query** gestiona un caché inteligente en el cliente. Esto permite almacenar respuestas en memoria durante la sesión del usuario, haciendo que retroceder a una página previamente visitada o reseleccionar un personaje sea inmediato sin generar red de salida.

Esta decisión arquitectónica demuestra un uso consciente de la herramienta correcta para el problema real, evitando la sobreingeniería de utilizar SSR por defecto cuando la experiencia de usuario se ve favorecida por el cliente.

---

## 2. Resiliencia ante el Rate Limit (HTTP 429) en el Cliente

Al delegar el fetching al navegador, surge el desafío técnico de evitar que un usuario activo genere ráfagas de peticiones concurrentes que excedan el límite de la API pública (`429 Too Many Requests`). Para mitigarlo, se diseñó una estrategia multicapa en el cliente:

### Caché Inteligente y Deduplicación

- **staleTime en React Query:** Se configuró un tiempo de frescura de 1 hora para las consultas, impidiendo peticiones de red duplicadas sobre listados o personajes ya resueltos.
- **Optimización en `useCharacterQuery`:** Antes de disparar un fetch para obtener el detalle de un personaje por ID (`/character/{id}`), el hook inspecciona la caché global en busca de ese ítem dentro de las consultas de listas previamente cargadas (`["characters", ...]`). Si el personaje ya se bajó en una página del catálogo, se inyecta directamente como `initialData`, reduciendo a cero los llamados adicionales al endpoint individual.

### Control de Concurrencia de Imágenes

- **Estrategia Direct-to-Browser:** Por defecto, al usar `/_next/image`, nuestro propio servidor actúa como proxy descargando las imágenes de origen simultáneamente. En una grilla de 20 tarjetas, esto puede disparar 20 peticiones simultáneas desde una misma IP de servidor, gatillando un error 429. Se aplicó la prop `unoptimized` en `<Image />` para que las peticiones las realice directamente el navegador de cada usuario final, distribuyendo la carga.
- **Lazy loading nativo (`LazyImage`):** Cada avatar se envuelve en un componente que usa `IntersectionObserver` (`rootMargin: 200px`) para no montar el `<Image>` real hasta que la tarjeta está por entrar en el viewport — así una grilla de 20 personajes nunca dispara sus 20 imágenes de una sola vez, solo las que efectivamente se van a ver. Las primeras `ABOVE_FOLD_CARD_COUNT` tarjetas (siempre visibles al cargar) se marcan `priority` y se saltean el observer, cargando de inmediato.
- **Bloqueo de Paginación:** Mientras `isPending` está activo (fetching del listado en curso), los botones de paginación se deshabilitan temporalmente, impidiendo que el usuario haga clics repetidos que acumulen peticiones en segundo plano.
- **Cancelación de requests obsoletas (`AbortSignal`):** `getCharacters` y `getCharacterById` reciben el `signal` que React Query pasa a cada `queryFn`, y lo reenvían al `fetch` nativo. Si una búsqueda o navegación deja obsoleta una consulta en vuelo (por ejemplo, el usuario tipea de nuevo antes de que la anterior resuelva), React Query la cancela en vez de dejarla completarse igual y descartar el resultado — menos requests desperdiciadas contra la misma API rate-limitada.

### Reintentos y Tolerancia a Fallos

- La capa adaptadora (`rickandmorty.ts`) incorpora un mecanismo de reintentos ante un 429 puntual (hasta 2 reintentos, con backoff progresivo de 1s y 2s) antes de propagar el error.
- Si un avatar individual falla al cargar (ej. un 429 puntual en esa imagen), la tarjeta degrada limpiamente hacia un ícono neutral de reemplazo (estado local `hasError` en `CharacterCard`), conservando el layout de la tarjeta sin mostrar imágenes rotas.

---

## 3. Estado Compartible por URL y Lógica de Negocio

Para permitir la compartición de hipervínculos con el estado exacto de una exploración (ej. un link con la comparación ya armada entre Rick y Abadango), las variables de sesión se serializan en los parámetros de búsqueda de la URL:

- **Batching de navegaciones (`useUrlParams`):** Al actualizar un término de búsqueda y resetear la página a 1 simultáneamente, ambas modificaciones se empaquetan en un único objeto de estado y se procesan a través de un solo `router.replace()`. Esto previene condiciones de carrera donde dos escrituras consecutivas al historial del navegador interfieren entre sí.
- **Algoritmo puro de comparación (`lib/episodes.ts`):** La lógica matemática que calcula qué episodios son exclusivos del personaje 1, cuáles del 2 y cuáles son compartidos se aisló en una función pura (`computeEpisodeGroups`). Esto permite verificar la precisión del algoritmo (intersecciones parciales, totales o vacías) mediante suites de Jest sin necesidad de montar componentes de React ni simular el DOM.

---

## 4. Rendimiento, Hidratación y Limpieza de Consola

Durante el ciclo de desarrollo se auditaron las métricas de rendimiento y se mantuvieron las consolas libres de advertencias:

- **Optimización LCP:** Se aplicó la propiedad `priority` de forma selectiva únicamente a las primeras `ABOVE_FOLD_CARD_COUNT` tarjetas visibles en el viewport inicial, eliminando la advertencia de _Lazy Loading_ sobre el Largest Contentful Paint.
- **Estabilidad de Layout en Next Image:** Se reemplazó el uso genérico de `fill` por dimensiones explícitas (`width`/`height` de 300x300) en los avatares para evitar la condición de carrera interna de Next.js entre el layout pass del navegador y los chequeos de aserción en contenedores con `aspect-square`.
- **Manejo de Hydration Mismatches:** Se identificó que las extensiones de navegador que inyectan atributos en el DOM (como autocompletados o gestores de extensiones en `document.body`) pueden generar falsos positivos de advertencia de hidratación. Se verificó que en un entorno limpio, la aplicación produce un HTML determinista 100% idéntico entre el render de cliente y las previsualizaciones estáticas.

---

## 5. Arquitectura Orientada a Features (Screaming Architecture)

El proyecto prescinde de la agrupación por capas técnicas globales (`/components`, `/hooks`, `/lib` en raíz) para adoptar una división modular basada en el dominio del negocio (`features/character-explorer/`):

- **Cohesión y Mantenibilidad:** En applications que escalan, agrupar por tipo técnico dificulta rastrear todas las dependencias de una funcionalidad. Al agrupar por _Feature_, los clientes de API, hooks de consulta, adaptadores de tipos y vistas presentacionales de una funcionalidad viven de forma adyacente y autocontenida.
- **Separación estricta:** Solo los recursos genuinamente transversales y agnósticos al dominio (como la utilidad `cn()` para clases de Tailwind o el hook `useDebouncedValue`) se exponen en la carpeta general `shared/`.
- **Patrón Repository / Adapter:** La interfaz de red (`rickandmorty.ts`) encapsula por completo las llamadas `fetch` y la estructura REST de la API remota. Si en el futuro se optara por migrar a GraphQL, los cambios se restringirían exclusivamente a este archivo, garantizando que los componentes de UI y hooks mantengan intactos sus contratos de tipado.

---

## 6. Metodología de Desarrollo y Supervisión con IA

Este proyecto empleó modelos de Inteligencia Artificial (específicamente Claude) como herramienta de apoyo para el desarrollo ágil, estructurado bajo un estricto **criterio y supervisión de ingeniería**:

- **Aceleración de Maquetado y Testing:** Se utilizó la IA como acelerador para generar el _boilerplate_ inicial de componentes de Tailwind CSS, el mapeo de interfaces de TypeScript basadas en los schemas JSON de la API, y la estructura base para los entornos de prueba unitaria en Jest.
- **Supervisión y Criterio Arquitectónico (SECCIÓN CRÍTICA):** El rol del desarrollador se centró en la toma de decisiones técnicas, el control de calidad del código y la refactorización profunda. Las intervenciones manuales y correcciones arquitectónicas al código autogenerado incluyeron:
  - El planteo arquitectónico de utilizar CSR con React Query desde el día uno, evitando los costos computacionales injustificados de SSR para un explorador interactivo sin SEO.
  - La estrategia de resiliencia ante 429 pasó por más de una iteración: la primera versión precargaba todos los avatares de una página con una cola de concurrencia limitada antes de revelar la grilla; al medir que el lazy loading nativo vía `IntersectionObserver` (`LazyImage`) resolvía el mismo problema con menos código y sin retener la grilla oculta esperando imágenes fuera de vista, se simplificó a ese enfoque — priorizar la solución más simple que cumple el objetivo por sobre la primera que funciona.
  - La resolución de condiciones de carrera en la actualización y lectura por lotes del query string para sincronizar el historial de navegación sin parpadeos.
  - La implementación rigurosa del gate de seguridad en el DOM que bloquea la visualización del módulo de episodios hasta validar la selección en ambas secciones, cumpliendo de forma estricta con las reglas de negocio de la consigna.
