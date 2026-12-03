# Liga Pokémon Escolar

Juego de preguntas estilo **Pokémon** para **2.º de primaria (Perú)**, en **español**.
Sin frameworks, sin paso de compilación y **sin dependencias**: HTML + CSS + JavaScript
puros, listos para abrir desde un servidor estático. Tema oscuro de combate.

> 📷 Capturas en [`docs/screenshots/`](docs/screenshots/). Todo el contenido educativo vive
> en `quizzes/*.json` para que un docente lo edite sin tocar código.

---

## Capturas de pantalla

| Mapa de gimnasios | Combate | Victoria |
| :---: | :---: | :---: |
| ![Mapa de gimnasios](docs/screenshots/mapa-gimnasios.png) | ![Combate](docs/screenshots/combate.png) | ![Victoria](docs/screenshots/victoria.png) |

*(Capturas con Playwright contra `python3 -m http.server 8765`, servidor en `localhost:8765`.)*

### Flujo de pantallas

```
               ┌──────────────────────────────────────────────────────────────┐
               │                                                              │
               ▼                                                              │
   INICIO / MAPA DE GIMNASIOS ──────▶ ELEGIR COMPAÑERO ──────▶ COMBATE       │
   (screen-home)                      (screen-starter)        (screen-quiz)  │
       ▲                                                          │          │
       │                                                          ▼          │
       │                                                       VICTORIA      │
       │                                                     (screen-victory)│
       │                                                          │          │
       └──────────────────────────────────────────────────────────┘          │
                                                                             │
   [Esc / volver = atrás]   ❓ AYUDA (screen-help) ◀─────────────────────────┘
       (siempre disponible en la cabecera; Esc cierra y vuelve a la pantalla anterior)
```

Escapa (Pokémon huido) → queda para la **Revancha (Falladas)**. **Revancha** → COMBATE solo con las falladas.

---

## ¿Qué es?

**Liga Pokémon Escolar** es una app web de cuestionarios con mecánica de captura Pokémon.
Las preguntas son de **Matemática, Comunicación, Ciencia y Tecnología, Personal Social e
Inglés** alineadas con 2.º de primaria peruano. Es **100 % local**: código estático sin
construir, sin `npm`, sin frameworks, sin CDNs ni fuentes externas. Progreso en
`localStorage`. Licencia MIT ([`LICENSE`](LICENSE)).

---

## Instalación y arranque

Requiere un navegador moderno y (para servir) `python3`. No hay `npm install`, no hay build.

```bash
# Desde la raíz del repositorio:
python3 -m http.server 8765
# Abrir: http://localhost:8765/
```

- Cualquier servidor estático sirve (`python3 -m http.server`, Live Server, nginx…); el puerto
  `8765` es el usado por este proyecto, pero no es obligatorio.
- **`file://` (abrir `index.html` directamente):** los navegadores bloquean `fetch`, así que
  `quizzes/index.json` no se puede cargar automáticamente. En ese caso aparece la
  **barra de carga JSON** (**¿Usando archivo local (file://)? Puedes cargar un JSON adicional:** con selector `accept=".json" multiple`, varios a la vez) para **cargar los
  archivos `quizzes/*.json` a mano** (acepta **varios a la vez**). Con un servidor local,
  esa barra permanece oculta. La misma barra se muestra si `quizzes/index.json` falla.
- **Sin conexión / modo offline:** la app no necesita internet salvo por los **sprites**
  (`.gif` de `https://play.pokemonshowdown.com/sprites/ani/…`). Si no se pueden descargar,
  **cada Pokémon cae a una pokéball SVG inline** (nunca iconos de imagen rota). **No se usan
  fuentes externas ni CDNs**; el sonido es sintetizado con la **Web Audio API** y la lectura
  en voz alta usa la voz **del propio sistema** (`speechSynthesis`, si el navegador la soporta;
  si no, el botón 🔊 Leer se oculta). `quizzes/*.json` requiere servidor local o carga manual.
- **Aula sin internet:** sirve la carpeta con `python3 -m http.server 8765`, ya está todo
  incluido; el progreso se guarda por navegador (mismo navegador y perfil por alumno).

---

## Cómo se juega

Eliges un **gimnasio**, un **Pokémon inicial** (Charmander, Squirtle, Bulbasaur o Pikachu) y
respondes sus preguntas. Acierta para **atrapar** Pokémon, gana la **medalla** del gimnasio y
hace evolucionar a tu compañero. También hay **❓ Ayuda** en la cabecera con un resumen de
todo esto dentro del juego.

### Pantallas

1. **Mapa de gimnasios** (`screen-home`): elige un gimnasio, ve *Medallas: X de Y*, tus
   **puntos** y **logros**. Botón **🔄 Reiniciar medallas** (ver *Para docentes*).
2. **Elegir compañero** (`screen-starter`): elige tu Pokémon inicial y *¡Comenzar Gimnasio!*.
3. **Combate** (`screen-quiz`): Pokémon salvaje + pregunta + **3 opciones**; progreso
   *Pregunta X de N* + puntos; **🔊 Leer**; barra de **Evolución**; compañero; racha; tray de
   capturadas; `🏠 Salir`.
4. **Victoria** (`screen-victory`): medalla, *¡Medalla X Ganada! 🏅* / *¡Buen Esfuerzo!*,
   *Atrapaste X de Y en este combate.*, barra de progreso, puntos y logros, Pokémon
   capturados/escapados, **Mapa de Gimnasios** y **¡Revancha (Falladas)! ⚔️**.

### Mecánica de captura

- **Primer intento correcto:** ¡Atrapado con Éxito! Pokémon **capturado** (**+10 puntos**).
- **Primer error:** aparece una **pista del Pokédex** (`¡Casi! Pista del Pokédex 💡`).
  **Pista sin salto:** la pregunta **no se puede saltar**; no aparece *Siguiente* y
  **Enter/Espacio no hacen nada** en ese estado; elige otra opción entre las restantes; la
  opción fallada queda desactivada. (No cuenta como fallo extra: el segundo intento decide.)
- **Acierto tras la pista (segundo intento):** Pokémon **capturado** (**+5 puntos**).
- **Dos errores:** el Pokémon **se escapa** (`¡El Pokémon se escapó! 💨`, **+0 puntos**), se
  muestra la respuesta correcta, queda para la **Revancha (Falladas)** y se ofrece **Revancha**
  solo con las preguntas escapadas.
- Una captura es **al primer intento (acierto + capturado)** o **al segundo intento tras un
  error (capturado)**; las escapadas no son captura.

### Medalla del gimnasio (60 %)

Ganas la medalla si atrapas **≥ 60 % de las preguntas de este combate**:
`runCaughtCount / runLength >= 0.6`. **Solo cuenta la ronda actual**: no se mezcla con
intentos anteriores; **la revancha se puntúa por separado** (solo cuenta su propia ronda): si atrapas ≥ 60 % en la revancha también puedes ganar la medalla; el historial anterior nunca la regala. Medalla `badgeName` + `badgeColor` del gimnasio; `Medallas: X de Y`. Al conseguir
una medalla **nueva** sumas **+25** una vez (si ya la tenías, no se repite). Guardada en
`localStorage.pk_badges_earned`.

### Evolución

Tu compañero tiene **3 etapas**. Con **N** preguntas en el gimnasio (`runLength`, incluida la
revancha recalculada):

- **Etapa 1 → Etapa 2** al alcanzar **`ceil(N/3)`** aciertos al primer intento (mínimo 1).
- **Etapa 2 → Etapa 3** al alcanzar **`ceil(2N/3)`** (siempre después de la primera evolución).

Ejemplo N=8 → umbrales **3** y **6**; N=12 → **4** y **8**. La barra **Evolución** muestra el
**% real** (`aciertos al primer intento / N`), con **marcas (pips)** en los dos umbrales; no
hay números fijos. Los umbrales se **recalculan por gimnasio y por revancha**.
Pikachu solo tiene 2 formas (Pikachu → Raichu): en la etapa 3 se queda en Raichu.

### Barras de progreso reales

- **`Pregunta X de N`** + puntos (**pendiente / actual / hecho**) en combate.
- **Evolución** `correctCount/N`, pips en `ceil(N/3)` / `ceil(2N/3)`.
- **`Medallas: X de Y`** en el mapa.
- **Victoria:** `runCaughtCount/runLength` (barra + %), *Atrapaste X de Y*.
- **Capturadas / escapadas** en el tray; sin duplicados; las escapadas reintentables.

### Puntos, rachas y logros

- **+10** correcto al primer intento · **+5** correcto tras la pista · **+0** escapado ·
  **+25** medalla nueva. HUD ⭐ puntos (esta ronda) + 🔥 racha; persiste
  `localStorage.pk_stats` `{ totalPoints, bestStreak, achievements }`. **Racha:** encadena
  aciertos al primer intento; se reinicia con acierto tras pista o escape; `mejor racha` se
  guarda. **`Reiniciar medallas` no borra puntos ni logros.**

**Logros (7, español; `localStorage.pk_stats.achievements`; se desbloquean una vez con aviso):**

| Logro | Cómo se consigue |
| --- | --- |
| **Primera captura** | Primer acierto en cualquier gimnasio. |
| **Racha de 3** | 3 aciertos seguidos al primer intento. |
| **Racha de 5** | 5 aciertos seguidos al primer intento. |
| **Gimnasio perfecto** | Atrapar todas las preguntas del gimnasio (`runCaughtCount === runLength`). |
| **Primera medalla** | Ganar la primera medalla. |
| **100 puntos** | Acumular ≥100 puntos en total. |
| **Maestro de la Liga** | Tener todas las medallas. |

---

## Controles

### Ratón / táctil
Clic en opciones y botones; scroll en pantallas/paneles con `overflow`.

### Teclado
- **`1` / `2` / `3`** (`Digit1-3`): responder opción 1, 2 o 3. En pista, siguen funcionando
  sobre las opciones restantes (la fallada está desactivada).
- **`Enter` / `Espacio`**: activar el control enfocado; tras resolver, avanzar
  (*Siguiente*). **Nunca doble disparo**; botones nativos se dejan a su acción nativa. En
  **pista no hace nada**; no se puede saltar. Se mantiene el foco no-hijack mientras se
  escribe en un input.
- **Flechas `↑ ↓ ← →`** (D-pad): **navegación espacial** por la pantalla activa; `Tab`
  nativo; **anillo de foco amarillo**; `scrollIntoView`. Scrollable (gym grid, ayuda…).
- **`Esc`** vuelve atrás: *screen-starter*→mapa; *combate*→mapa (**si la pregunta no está
  resuelta** pide confirmar `¿Salir del combate? Perderás este intento.`; si está resuelta
  sale); *victoria*→mapa; **Ayuda→cerrar** (vuelve a la pantalla anterior). En mandos TV
  también **`GoBack`** / **`BrowserBack`**.

### Mando de **Google TV** (mando TV)
No se necesita ratón. **Flechas + `Enter` + `Esc`/`GoBack`**; todas las pantallas
(**incluida Ayuda**) tienen foco de pantalla, navegación espacial, `scrollIntoView` y scroll;
el foco no se roba; anillo visible. Escena **16:9 bloqueada** en TV grande; en vertical
todo es desplazable. **Botón «✕ Cerrar»** nativo en Ayuda. **🔊 Leer** lee pregunta+opciones
(`es-PE`, velocidad 0.9); se cancela al cambiar de pregunta o salir. Sin soporte de voz, se
oculta. **Música/Efectos** propias, no bloquean el resto.

### Lectura en voz alta
Botón **🔊 Leer**: lee pasaje (si lo hay) + pregunta + *Opción N: …*; `speechSynthesis`,
`lang='es-PE'`, `rate=0.9`; cancela antes; `stopSpeaking` al avanzar/salir; oculto si no
soportado; **no** interfiere con música/efectos.

### Responsive / accesibilidad
`rem`/`%`/`vw`/`vh`/`clamp`; **escena 16:9** en TV ancha; **retrato** (412×760) todo
alcanzable; **bloque compacto** `(max-width: 900px), (max-height: 750px)`; `prefers-reduced-
motion` reduce animaciones y confeti; `user-select:none`; objetivos táctiles grandes.

---

## Formato de las preguntas (JSON)

**Ubicación:** `quizzes/*.json`, con **manifest** `quizzes/index.json`. App sirve archivos
estáticos; no hay backend. Verificación del esquema:

```bash
python3 -c "import json,glob;[print(p, all(len(q['options'])==3 and q['answerIndex'] in (0,1,2) and q.get('hint') and q.get('explanation') for q in json.load(open(p))['questions'])) for p in glob.glob('quizzes/*.json') if not p.endswith('index.json')]"
# cada línea debe imprimir True
```

### Cuestionario (`quizzes/<id>.json`; estructura de ejemplo — archivo nuevo que creas, nombre libre)

```json
{
  "id": "mi-gimnasio",
  "title": "Título del cuestionario",
  "subject": "Matemática",
  "gymName": "Gimnasio Mi Colegio",
  "badgeName": "Medalla Estrella",
  "badgeColor": "#f59e0b",
  "questions": [
    {
      "id": "q1",
      "wildPokemon": "Pikachu",
      "readingPassage": null,
      "question": "¿Cuánto es 2 + 2?",
      "options": ["3", "4", "5"],
      "answerIndex": 1,
      "hint": "Cuenta de dos en dos.",
      "explanation": "¡Correcto! 2 + 2 = 4.",
      "type": "math"
    }
  ]
}
```

**Campos por pregunta:**
- `id` (string; opcional pero recomendado).
- `question` (string).
- `options`: **exactamente 3** strings.
- `answerIndex`: **0, 1 o 2** (índice de la correcta).
- `hint`: pista (obligatoria, no vacía).
- `explanation`: retroalimentación (obligatoria, no vacía).
- `wildPokemon` (opcional; si no hay sprite, cae a pokéball; por defecto Pikachu).
- `readingPassage` (opcional; `null` o string; para `type:"reading"`).
- `type` (opcional): **`capture` | `math` | `vocab` | `reading`**; por defecto `capture`.
  Solo añade un acento visual (y aviso del Pokédex por tipo); **la mecánica de captura es la
  misma para todos**. Textos: `⚡ Wild X` / `🧮 Desafío de Matemáticas` / `📖 Vocabulario` /
  `📖 Lectura`.

**Campos de gimnasio:** `id`, `title`, `subject`, `gymName`, `badgeName`, `badgeColor`,
`questions`.

### Manifest (`quizzes/index.json`)

```json
[
  {
    "id": "mi-gimnasio",
    "title": "Título del cuestionario",
    "subject": "Matemática",
    "gymName": "Gimnasio Mi Colegio",
    "badgeName": "Medalla Estrella",
    "badgeColor": "#f59e0b",
    "file": "quizzes/mi-gimnasio.json"
  }
]
```

`file` opcional (por defecto `quizzes/<id>.json`). Sin `file`, se carga `quizzes/<id>.json`.

### Cómo añade un docente una pregunta / gimnasio

1. Crea `quizzes/mi-gimnasio.json` (nombre libre; `<id>.json`) con el esquema de arriba (3 opciones, `answerIndex` 0-2,
   `hint`, `explanation`, `type` opcional).
2. Añade una entrada en `quizzes/index.json` con `id`, `title`, `subject`, `gymName`,
   `badgeName`, `badgeColor`, `file`.
3. Sirve la carpeta (`python3 -m http.server 8765`) y **recarga**. El gimnasio aparece.
4. Revisa con el comando de esquema de arriba (`True` en cada línea).
5. **Sin manifest / `file://`:** usa la barra de carga JSON (abajo) para cargar el `.json`
   a mano; si `quizzes/index.json` falla, la barra se muestra automáticamente. Acepta
   **varios archivos**. Los extra se añaden sin reiniciar.

---

## Para docentes

- **Reiniciar medallas:** botón **🔄 Reiniciar medallas** (cabecera). Confirmación
  `¿Reiniciar todas las medallas ganadas?`. **Borra solo las medallas** (`pk_badges_earned`;
  tarjetas vuelven a *Pendiente*; `Medallas: 0 de N`); **conserva puntos, mejor racha y
  logros** (`pk_stats`). (Re-ganar una medalla borrada puede volver a sumar +25; los logros
  no se repiten.) Requiere confirmación; no afecta a otros navegadores.
- **Cargar preguntas extra:** barra de carga JSON (`multiple`, varios a la vez); manifiesto
  propio; edita `quizzes/*.json` con cualquier editor; esquema arriba. No se sube nada a
  internet.
- **Aula offline:** `python3 -m http.server 8765`; sin CDN/fuentes; sprites→pokéball;
  progreso por navegador (`localStorage`); limpiar datos del sitio resetea todo; no se
  guarda en servidor. **No** se comparten datos entre alumnos.
- **Accesibilidad en clase:** teclado completo; mando TV; `prefers-reduced-motion`;
  lectura en voz alta; `🏠 Salir`; `Esc`. No hay registro ni nombres de alumnos.
- **Reinicio total de progreso:** `Reiniciar medallas` (solo medallas) **o** borrar datos
  del sitio / `localStorage` (`pk_badges_earned`, `pk_stats`) para todo. `Música`/`Efectos`
  son por sesión.

---

## Arquitectura (sin dependencias)

```
index.html
css/base.css  css/home.css  css/starter.css  css/battle.css  css/victory.css   (no hay css/index.css)
js/pokemon-svgs.js   → sprites + badgeSvg + STARTER_PRESETS
js/audio.js          → Web Audio chiptune/SFX + lectura en voz alta (speakText/stopSpeaking)
js/quiz-loader.js    → manifest quizzes/index.json + carga JSON manual + avisos (toasts)
js/index.js          → estado, combate, captura, puntos/rachas/logros, evolución, ayuda, teclado/TV
quizzes/index.json   → manifest
quizzes/*.json       → cuestionarios
docs/screenshots/    → capturas
LICENSE
```

Orden de scripts inmutable: `pokemon-svgs.js` → `audio.js` → `quiz-loader.js` → `index.js`.
UI en español. Tema oscuro; variables CSS existentes. No `localStorage` frágil: lectura/escritura
defensiva. Avisos con `#toast-container`, **no `alert()`**. Sin `css/index.css`.

### Pantalla de ayuda integrada
`#screen-help` + botón **❓ Ayuda**; `openHelp()`; **Esc/`GoBack`/`BrowserBack`** o
**✕ Cerrar** (`closeHelpScreen()`); vuelve a la pantalla anterior; contenedor con scroll;
**teclado + mando TV**; **espejo en español** de este README (cómo se juega, controles,
puntos/rachas/logros, medalla 60 %, +10/+5/+25, evolución, pista sin salto, docentes;
números y nombres iguales; **7 logros**: Primera captura, Racha de 3, Racha de 5, Gimnasio
perfecto, Primera medalla, 100 puntos, Maestro de la Liga).

---

## Novedades — correcciones y funciones (2026-12-02)

Documentación de esta ronda de mejoras (todo integrado, sin dependencias):

**Correcciones de juego**
- **Pista sin salto / hint-state skip fix:** tras un primer error no se puede avanzar; no se
  muestra *Siguiente*; `Enter/Espacio` no hace nada; `currentQuestionResolved`; la pregunta
  solo avanza al resolver (captura o segundo error). No se puede contestar una pregunta sin
  resolver.
- **Enter double-fire / duplicación de respuesta fix:** no `nextQuestion()` doble; botones
  nativos + guard; `currentQuestionResolved`; *Siguiente* avanza **una vez**; no se duplican
  intentos/capturas; mid-typing no secuestra teclas.
- **Medalla por ronda actual / run-scoped badge math (rematch exploit):** `runCaughtCount /
  runLength >= 0.6` solo sobre la ronda actual; **rematch por separado**; no mezcla
  historial; sin medalla gratis por el historial anterior (la revancha puede ganarla con ≥60 % de su propia ronda); +25 solo al ganar medalla nueva.
- **Tray de-duplication:** no se duplican huecos; `runLength` real; capturado+escapado
  correcto; rematch limpia escapados; no 11-slots; real sprite en capturados.
- **Victory copy + score line:** *¡Medalla X Ganada!* sin duplicar «Medalla»; *¡Buen
  Esfuerzo!*; `Atrapaste X de Y en este combate.`; barra real; `Medallas: X de Y`.
- **Toasts instead of `alert()`:** `#toast-container`, `.toast`, errores `err`, 3.5 s;
  carga JSON, medalla, logros, reset; sin `alert()`.
- **Safe `localStorage`:** lectura/escritura defensiva (`try/catch`, JSON válido, valores
  saneados); `pk_badges_earned`, `pk_stats`; corrupto no rompe; reset seguro.
- **Escape/back correctness + no keyboard hijack:** `Escape`/`GoBack`/`BrowserBack`, orden,
  `screen-*`, confirmación al salir de combate a medias; `isMidTyping`.
- **Hint-state Enter no-op** y `currentQuestionResolved`; `Siguiente` `hidden` hasta resolver.
- **Sprite/offline fixes:** `handleSpriteError`, `onerror`, pokéball SVG inline, sin imagen
  rota; `renderPokemonVisual`; `.sprite-fallback`; funciona sin internet; HUD/starter/victory.

**Funciones nuevas**
- **Offline sprite fallback:** inline pokéball; sin CDN; sin fuentes externas; `object-fit`.
- **Portrait layout:** retrato 412×760 todo accesible; scroll; no `overflow hidden !important`
  rompe; `screen` scrollables.
- **TV sizing / responsive:** escena 16:9; `rem/clamp/%/vw/vh`; **bloque compacto**
  `(max-width:900px),(max-height:750px)`; textos/botones/pregunta legibles 1080p/720p;
  `prefers-reduced-motion`. Verificado 1920×1080, 1024×600, 412×760.
- **D-pad remote navigation:** Google TV; flechas espaciales; `Enter/Space` sin doble;
  `Esc/GoBack/BrowserBack`; foco de pantalla; `scrollIntoView`; anillo; `Tab`; scrollables.
- **Read-aloud:** 🔊 Leer; `es-PE`; 0.9; `speechSynthesis`; cancela; `stopSpeaking`; oculta
  si no soporta; `readingPassage`.
- **Evolution scaling + progress scaling:** `ceil(N/3)`, `ceil(2N/3)`; 3 etapas; barra real;
  `Pregunta X de N`; puntos `done/current/pending`; `Medallas X de Y`; victoria `X/Y`; pips;
  no denominadores constantes.
- **Question types:** `capture|math|vocab|reading`; acento; pasaje; mecánica idéntica;
  esquema 3 opciones.
- **Points, streaks, achievements (gamificación):** +10/+5/+0/+25; racha; `pk_stats`;
  `totalPoints`, `bestStreak`; HUD; victoria; 7 logros español; `pk_badges_earned`.
- **Badge reset (docente):** 🔄 Reiniciar medallas; solo medallas; conserva puntos/logros.
- **Help screen (ayuda integrada):** `#screen-help`; ❓ Ayuda; Esc/back; vuelve; scroll;
  espejo README español; mismos números/nombres.
- **README + screenshots:** guía completa; `docs/screenshots/`; diagrama ASCII; esquema;
  docentes; offline; esta sección.

*(Ronda: hint-state skip, Enter double-fire/dup, run-scoped badge math rematch exploit,
tray dedupe, victory copy+score, toasts vs alert, safe localStorage, offline sprite
fallback, portrait, TV sizing, D-pad, read-aloud, evolution/progress scaling, question
types, points/streaks/achievements, help screen.)*

---

## Verificación rápida

```bash
# Esquema JSON (cada línea debe imprimir True):
python3 -c "import json,glob;[print(p, all(len(q['options'])==3 and q['answerIndex'] in (0,1,2) and q.get('hint') and q.get('explanation') for q in json.load(open(p))['questions'])) for p in glob.glob('quizzes/*.json') if not p.endswith('index.json')]"
# Juego + ayuda + consola limpia con Playwright contra http://localhost:8765
```

Consola del navegador sin errores. Sin tests externos; `node --check js/*.js`. Sin cambios
de quiz que rompan el esquema. No se commitean `.idea/`, `prompt.md`, `docs/superpowers/`,
`.superpowers/`; sí `README.md`, `docs/screenshots/`.
