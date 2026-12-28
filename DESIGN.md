---
# Machine-readable token summary. Human rules below remain the full spec; this front matter
# is the fast path for agents. If any value changes, update BOTH this block and the tables below.
title: Design System
theme: Paper Light
dark_mode: false
reading_background: warm off-white, never pure white
colors:
  surfaces:
    paper: "#faf6f0"            # main background everywhere
    paper-line: "#d5c3b8"       # borders, dividers, 1px card outlines
    surface: "#ffffff"          # cards, sheets, modals (lifted off paper)
    surface-hover: "#f2ede4"    # pressed/active surfaces
  text:
    text-primary: "#2d2a26"     # story text, headings
    text-secondary: "#51443c"   # labels, metadata
    text-muted: "#76685f"       # timestamps, hints. 4.98:1 on paper, 4.60:1 on audio-bg
    text-accent: "#6f4627"      # links, interactive text (terracotta)
    text-accent-dark: "#543013" # pressed accent
  accents:
    accent: "#6f4627"           # terracotta: primary buttons, active progress, audio fill
    accent-hover: "#543013"
    accent-soft: "#ffdcc5"      # tooltip/highlight backgrounds
    accent-softer: "#fff8f3"
    secondary-accent: "#506354" # moss: completion indicators only
    secondary-accent-soft: "#d0e5d2"
  feedback:
    success: "#506354"          # moss (same family as secondary-accent)
    success-bg: "#d0e5d2"
    error: "#ba1a1a"            # clay red, never bright
    error-bg: "#ffdad6"
    warning: "#644c23"
    warning-bg: "#f5e6c4"
accent_roles:
  accent: "primary actions, focus, active progress, links. NOT a status color, NOT a success color"
  secondary-accent: "completion indicators, secondary highlights. NOT the primary action color"
  success_error: "outcomes only. Never used for learner identity, never color-alone"
typography:
  families:
    reading_and_headlines: Lora        # serif
    story_letter: "Iowan Old Style, Palatino, Palatino Linotype, Book Antiqua, Georgia"  # italic, system stack, no download
    ui_labels: Roboto Flex             # sans
    ipa: system monospace stack only
  type_scale:
    headline-lg: { font: Lora, size: 24px, weight: 700, line: 32px, tracking: -0.02em }
    headline-md: { font: Lora, size: 18px, weight: 600, line: 24px, tracking: -0.02em }
    story-body: { font: Lora, size: 18px, weight: 400, line: 32px }
    story-letter: { font: "Iowan Old Style, Palatino, Palatino Linotype, Book Antiqua, Georgia, serif", style: italic, size: 18px, line: 36px, indent: 24px, rule: "1px paper-line" }
    body-main: { font: Lora, size: 16px, weight: 400, line: 28px }
    nav-ui: { font: Roboto Flex, size: 16px, weight: 500, line: 24px }
    label-md: { font: Roboto Flex, size: 14px, weight: 600, line: 20px }
    label-sm: { font: Roboto Flex, size: 12px, weight: 500, line: 16px }
    button_labels: { font: Roboto Flex, size: 14px, weight: 700, line: 20px }  # button labels only; other label-md uses stay 600
  loading: self-hosted next/font, font-display swap, specified weights only
shape:
  radius:
    sm: 8px        # badges, tags, chips
    md: 16px       # cards, buttons, inputs, audio player
    lg: 24px       # modals, bottom sheets, large cards
    full: 9999px   # step-nav pills and circular elements ONLY
  elevation: tonal layering + 1px borders, no card shadows; subtle shadow on sticky elements only
spacing:
  base: 4px
  scale: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64]
touch_targets:
  minimum: 44px
  comfortable: 48px # primary actions
  exemption: inline word spans in story text
motion:
  source: "src/app/globals.css :root. Shared duration, easing, distance, scale, and blur names."
  ease_smooth_out: "cubic-bezier(0.22, 1, 0.36, 1)" # position changes: karaoke highlight, sticky bar enter, step-nav dismiss
  duration_quick: 150ms # step nav sliding off for the keyboard
  karaoke_highlight: "200ms ease-smooth-out. Duration stays 200ms."
  sticky_bar_enter: "180ms ease-smooth-out. Audio bar and character band."
  sheets_and_steps: "Ver el texto, Cómo, and word help: 200ms --ease-smooth-out rise, symmetric. Reduced motion keeps a short fade and drops the slide. Lesson steps: 180ms rise in and drop out."
  exam_vocab_disclosure: "Exam Task 1 vocabulary list. Same disclosure as Preguntas: panel 200ms --ease-smooth-out via grid-template-rows; body fades and rises 8px in 180ms. List stays mounted. 12px between the toggle and the card. 32px before the Fill in the translation story. Reduced motion jumps."
  browsing_tab_page: "Switching Inicio, Lecciones, or Herramientas fades the page body to paper in 200ms --ease-smooth-out and leaves it blank until the next body fades in. Header and tab bar stay. Reduced motion cuts."
  trigger_pop: "Dialogs only, transform-origin center. 250ms ease-smooth-out, scale 0.96 plus fade. Reduced motion keeps the fade and drops the scale. Selection and Traducción note menus show immediately. Bottom sheets and the teacher side panel stay on their edge slides."
  unused: "Bounce easings are defined and not used. No bounce or rotation. No scale on chrome except sound-chart cells (see Guía de sonidos), ActionButton, the shared teacher buttons in teacher-ui.ts, the student tab bar, the lesson step buttons, and trigger_pop."
  pressable: "Drill Lab primaries (Comprobar, Siguiente) and recovery-strip action buttons only. 2px --press-ink border, 3px 3px 0 --press-ink hard shadow; hover translate(1px,1px) + 2px shadow; press translate(3px,3px) + shadow 0. 120ms ease on transform and box-shadow. Replaces the .action-press scale on those buttons. Reduced motion: no transform, shadow appears and disappears with state."
  recovery_strip: "One-line error/pending states render as one full-width row, 16px radius, 1px --paper-line. Error: --error-bg fill. Pending: --accent-softer. No action needed: plain --surface. One 14px line + at most one inline pressable action (40px, weight 700). No stacked alerts, no modal."
layout:
  model: one layout that breathes; mobile-first, 672px max content column on desktop
  floor: 375px
  breakpoint_tablet: 600px
  breakpoint_desktop: 1024px
  teacher_exception: /teacher/* is desktop-first 3-column; never applies to student routes
  marketing_exception: /workshop and /workshop/gracias match the Thrive webinar pages. Not paper. No tab bar.
components:
  buttons: [primary, secondary, ghost, step-nav-pill, ActionButton]
  teacher_month_card: "Este mes group card, rounded-sheet, three zones split by 1px paper-line: today band (accent-softer, countdown + Abrir la clase / Entrar a Zoom all day), group (click opens the 8-class panel), readiness (Check + 'Las 8 clases tienen contenido.' or CircleDashed + per-class links). Selected: 1px accent border. Buttons from src/components/teacher/teacher-ui.ts."
  teacher_class_row: "8-class strip row: label-sm 'Clase N · Tipo · date', label-md title, status line (Check/CircleDashed content, recording after class, 'Asistieron N de M'). Right: Elegir contenido when needed, compact Copiar link, chevron. Today on accent-softer; selected = 1px inset accent ring. Quitar clase, Desbloquear, Cambiar tipo and attendee names live in the right panel."
  teacher_observation_chip: "8px radius (rounded-small), surface-hover fill, 1px paper-line border, Lucide X in a 44px hit area. Not a pill."
  teacher_back: "Nested /teacher pages with a meta line: one toolbar row, 32px chevron (44px hit), then label-sm text-secondary meta, action on the opposite side. headline-lg title on the next line, 12px below, full width. Catalog edit pages have no meta line: the same chevron sits on the title row, 8px to the left of the headline-lg title, top-aligned. Top-level tabs have no chevron; their action stays on the title row."
  month_start_calendar: "Nuevo mes, Patrón step, under the weekday chips. Monday-first month grid. Tappable days are the chosen weekdays, plus the previous month's last three days when they match. Class days use accent fill. A closing class in the next month's first two weeks stays filled and is not a start day. Mover una clase (outline button, accent-soft while on) switches the grid: tap a class, then another day in the month or the next month's first two weeks. The armed class gets a white inset ring. Volver al patrón is a text-accent link. Changing the start day or weekdays clears moves."
  teacher_observation_ficha: "Student detail Observación uses three family fields (Errores comunes, Sonidos, Gramática) in one row at 1024px+, stacked below. Notas de clase keeps one Etiqueta field."
  mission_card: "Inicio, under Seguir (or under the join hero). White, 1px paper-line, 16px radius, px-4 py-3. Title = tag display_name; one framing line; one primary Practicar; quiet text 'más tarde' (label-sm, text-muted, no border/fill, 44px). Absent when no unfinished intro, snoozed to next local midnight, or preview."
  review_card: "Inicio, under the intro mission if any. Smaller invite: title Repaso, one line 'Hay ejercicios esperando.', one Practicar to /tools/practica?repaso=1. No más tarde. Absent when today's review pile is empty or preview. The pile includes due flashcards, so a student with no classroom level sees it when captured cards are due."
  self_paced_course_card: "Inicio, after the review invite and before the month progress card. One card per published self-paced course the student owns. White, 1px paper-line, 24px radius, 16px padding. Course name (label-md) links to /course/{id}. Meter is '{completed}/{ready} lecciones' for lessons that exist. 4px accent bar on paper-line, filled against ready. Continuar (48px, accent) to /lesson/{slug} of the next incomplete lesson. When the ready lessons are done but the planned total is not (Iplo stays 23): Ver lecciones to the course page, not Completaste el curso. Completaste el curso only when ready covers the planned total and every lesson is completed. Empty course: meter only, no button, no completion line."
  course_outline: "Browsing page /course/{id}. Tab bar stays, no tab active. Title headline-lg, meter label-md. Rows are the lessons that exist, position order, 8px apart, min-h 48px. Done: white card, paper-line, moss Check, links back. Current: accent-soft fill, accent border, links. Locked: muted text, no link. A teacher row that is locked still links. Under the list, when planned exceeds ready: one body-main line, Las demás lecciones todavía no están en la app. No empty future rows. Completaste el curso only when the planned set exists and is done."
  drill_lab: "Herramientas entry card (24px radius, counts only: 'Tarjetas dominadas: N · Aprendiendo: M'; both zero shows the day-one invitation instead) + /tools/practica one-item-at-a-time. Intro sitting: teach + up to 5 unseen drills, no flashcards. Review: up to 5 due flashcards first, then mixed drills, cap 5 per category. Flashcards are always typed cloze, never MCQ. The cloze blank IS the input (no field under the sentence); see cloze_blank. A captured card shows its Spanish as the blank's placeholder. A split expression (put all my toys away) adds one label-md text-secondary line under the sentence, 'Incluye: {object}' with the English object in text-primary medium, so the student knows the object goes in the blank; it stays visible while typing. Translation items keep the labeled field. MCQ first round is the choices alone; the picked choice shows inside the blank. Primary actions (Comprobar, Siguiente) are centered, min 192px, 48px, pressable (see motion.pressable). Volver a Herramientas stays the centered secondary. Sentence to button is 48px: 8px, a reserved 24px feedback line, 16px. Enter checks, Enter again goes on. Feedback is one centered line; graduation is 'Ya la dominas.'; miss shows 'Era: …' in text-secondary."
  cloze_blank: "Inline answer field inside a story-body sentence (Drill Lab). Grows with the typed text (sizer grid), min 4.5em, never wider than the column (long answers wrap to their own line and scroll inside). Idle: surface-hover fill, 2px text-muted bottom rule, 8px top radius, left-aligned text and caret, Spanish hint as Lora 16px text-muted placeholder. Hover (fine pointer only): rule darkens to text-secondary. Focus: accent-soft fill, accent rule, accent caret, placeholder text-secondary (contrast). Correct: success-bg + success rule. Miss: error-bg + error rule + struck text; the answer stays in the feedback line. 150ms ease-smooth-out color only, none with reduced motion. Tapping anywhere in the sentence focuses the blank. Fine pointers autofocus on each item; touch waits for a tap so the keyboard doesn't cover the sentence. 18px text (no iOS zoom), enterkeyhint go, no autocorrect."
  word_capture: "Word help sheet, logged-in student on a story-backed lesson, gloss has Spanish, sentence found. Ghost Plus (20px, 44px hit, play-button style) at the end of the first gloss row. Tap opens a confirm under the gloss, above a 1px paper-line rule: the sentence in Lora 16/28 text-secondary with the target in 600 text-primary, then quiet Cancelar + primary Guardar tarjeta on the right. Saved: the plus leaves and Check (success) + 'Guardada en tus tarjetas.' stays. Reopening that word in the same lesson shows 'Ya está en tus tarjetas.' with no plus. One-time MicroExplanation (dismissKey flashcard-plus) under the gloss until closed."
  audio_course_player: "Paper lesson. Header type Audio. Mode chip Escucha or Traduce uses rounded-card (16px), not a pill. English line is headline-lg, centered, current word accent-soft for 200ms. Spanish teaching is a caption: body-main, text-primary, max 18rem, one sentence, at most three lines, no highlight. English, the Spanish caption, and the question share one anchor, 20dvh below the chip, so the eye stays put. The field continues down from the question. Otra vez is its own caption. When the question starts, that caption goes away and the question plus the input appear while the question audio keeps playing. The audio pauses after the question. Prompt: label En inglés, input, No sé (quiet) left, Enviar right. The read-only field and the check or X share the spoken model line: they appear and leave together. Success-bg on a hit, error-bg on a miss. Correct: Check + Esa sí. Miss: X + Era in error text. No spoken model: 2.5s hold. No sound. End: Listo, then Palabras de hoy as the same chip, no counts. Sticky transport reuses the story player: seek, back 15s, play, forward 15s. No speed, no score. Forward 15s stops at an unanswered question until the lesson has been completed once."
  sound_chart: "Public /sounds. Title row is Guía de sonidos plus Comparar con español (label-sm) and a boolean-lens switch. No bar while the title is on screen. Once it scrolls under the header, the same row docks as a capsule. Consonant cards: 3 columns, fixed 144px height, IPA + catalog informal name + reserved keyword line. Info is a 44px top-left control. Video is a 44px top-right control, not the card tap. Card tap plays the keyword; a second tap within 1200ms plays it at 0.75. Press scales to 0.97. Two full-width vowel trapezoids (chips and arrows, 44px). Spanish ghosts on the monophthong trapezoid only, when the lens is on; a tap plays a Mexican Spanish example word. Igual cards invert to a dark fill. Parecido is a terracotta border. Unico is dashed. No dot on Info. Explanation page from the video modal and from the info sheet."
  drill_teach_card: "Lead in story-body serif with inline strong/em. Example groups: own lines, italic serif story-body, 16px indent, 1px paper-line left rule, 12px between groups. Closing: body-main text-muted, 24px above. Siguiente centered."
  quiet_text_action: "Text-only secondary action (label-sm, text-muted, 44px hit area). Used for dismissals like 'más tarde'. Not button-shaped."
  story_sentence_ref: "Every 5th sentence in kind=story running text. First child of .sentence-unit: label-sm, text-muted, tabular-nums, 4px after the digits. pointer-events none, aria-hidden. Digits only, no gutter, no circle, no accent. Song bios off. Dialogue / Movie Talk / song unmarked."
  script_stack: "Dialogue and Movie Talk speaker lines. Lora 18px, line-height 28px, 4px row gap. Two-column subgrid: name column is max-content of the longest speaker, spoken column is one shared left edge. Name cell is start-aligned (fit-content), so a Movie Talk name chip hugs the letters, not the full column. Rows align-items start: the name sits on the first spoken line, not the vertical center of a wrap. Movie Talk name chip is 20px line-height with 4px top offset inside the 28px first line. Movie Talk wash is 2px 8px. Wrap hangs under spoken words. A newline with no Name- / Name: prefix continues the previous speaker in the spoken column (empty name cell). A full-line bracket stage direction uses the same spoken column (empty name cell, label-sm italic muted) with 8px margin above and below the row. Scene breaks span both columns and clear the speaker."
  character_band: "Movie Talk Diálogo chips. Overflow: left-align, 40px edge fade, 44px circular ChevronLeft/Right (Más personajes / Personajes anteriores). Scroll 200ms ease-smooth-out (~70% of the well). Fits: centered, no arrows, no fade. prefers-reduced-motion: jump."
  step_instructions: "story steps + dialogue read step (kind=dialogue uses DIALOGUE_READ_COPY; other dialogue steps inherit story copy) + video summary steps + presentation cycle steps + Movie Talk steps except Fin + conversation page + music class steps. Content-column header: step title headline-md, then copy.line as one label-md text-secondary sentence. Conversation has no steps: hide the title and put Cómo beside the one-liner. 44px Info (aria-label Cómo) opens the existing bottom sheet (no sheet title; close only in the toolbar): section ¿Qué hago? (full instructions + note) then ¿Por qué? (full why paragraph). No why: only ¿Qué hago?. Live class uses lineLive for Traducción and Respuestas. Why cards: MicroExplanation shows whyShort (accent-softer, label-md, X only, one-time localStorage) under the one-liner; first-time students, every mode; skip teacher chrome. Presentation Video has no why card. Movie Talk Warm-up and Fin have no why card. Conversation dismiss key is conversation (one-time across classes). Dialogue read dismiss key is dialogue. Music dismiss keys are music-{stepId} (one-time across songs). Sticky header and dot nav unchanged."
  welcome_card: "Classroom first-run only. Dismissal is profiles.welcome_seen_at. The card is vertically centered in the space between the header and the tab bar (on a story lesson, between the sticky header and the bottom of the screen). White rounded-card, 1px paper-line, p-4. Title headline-md, left-aligned. Lead and closing body-main text-secondary. Its own disc list (8px gap, 20px indent), bold leads. One ActionButton Entendido, vamos (48px). Canonical /welcome. A browser that already dismissed copies that into the account. Teacher preview skips it. Copy in src/lib/lesson-copy.ts WELCOME_COPY."
  story_text_selection: "Native selection inside .story-running-text uses the same quiet wash as sentence audio: accent-soft mixed 55% with paper, text-primary. No new color. Spaces live in .word-gap so the wash is one strip, not per-word boxes."
  selection_flag_menu: "Teacher only, story / dialogue / Movie Talk running text (songs stay off). A non-collapsed selection shows a fixed menu above the range: Negrita, Subrayar, Nota. Surface, 1px paper-line, 16px radius, 44px actions. No open animation. Negrita and Subrayar toggle and the menu stays. Nota opens a note field on that menu. Pointer down outside the menu closes it. A collapsed word tap still opens the word help sheet and does not show the menu. Traducción uses the same menu with Nota, and Vocabulario when the selection is in Ver inglés original or the Spanish paragraph. Vocabulario does not open a field: English first, then the Spanish equivalent. The type (Vocabulario, Gramática, Pronunciación, Cultura) and the note field open on Nota. Highlighting does not open a dialog. Escape, typing, or Delete dismisses it."
  class_vocab_checklist: "Slice 103, writing and conversation in Slice 105. Last lesson step, label Vocabulario de la clase. Students only after class, and only when a card exists. Teachers also during class, including an empty list. Each row is a white surface card, 1px paper-line, 16px radius, gap 12px. Word (label-md), Spanish (body-main), sentence (label-sm, text-muted). Checkbox is a 44px hit on the right, top-aligned. A check only selects: accent border, accent check, accent-softer fill. Owned rows stay checked and disabled on success-bg. Agregar a mis tarjetas is the primary button under the list, disabled until one unsaved row is selected. No Añadir todas. No search, no count. One-time MicroExplanation dismissKey class-vocab-step for students. Teachers get Quitar, Importar JSON, and on presentation and exam the secondary Añadir al vocabulario de la clase. Writing and conversation have no convert button. Teacher rows with a source show De la clase or De la conversación in label-sm text-muted. Students do not see that line."
  icons: Lucide React only, never emojis
  lesson_card: "Inicio and Lecciones row. Equal height via one reserved 16px muted line under the status. Song uses the Music icon. Live-only with a recording says Grabación disponible and does not link out."
  browsing_bottom_pad: "Content clears the tab bar: 72px on mobile (56px bar + 16px gap), 88px on desktop (56px bar + 16px float + 16px gap), plus the safe area."
  ask_teacher_button: "Student-only. Lesson step-nav: 44px accent circle, literal ?. Mid-lesson it sits between the pills (step-nav-ask). Last step it sits on the right, where Siguiente was; Listo stays in the middle column (step-nav-ask-done). Quiet bar: circle only, presentation live / conversation with no step nav / Traducción / audio course. When conversation shows Vocabulario de la clase, the student `?` uses the lesson step-nav placement. Browsing: ghost 44px ? in the header next to Perfil, same hit area as User, not in the tab bar. Hidden for teacher chrome, preview, exam, writing, and logged-out browsing. Sheet is WordHelpSheet; title ¿Preguntas?"
  teacher_preguntas_queue: "Session page, under the title. Disclosure, not a modal. 16px card. Header is 1fr auto 1fr: headline-md Preguntas left, unaddressed count chip center (rounded-small, tabular-nums; accent-softer when >0), 44px ChevronDown/Up right (swap, no rotate). Panel 200ms ease-smooth-out via grid-template-rows; body fades 180ms. Empty: CircleHelp 32px plus Todavía no hay preguntas. Item: paper fill, name label-md, body-main phrase, surface · time on one label-sm row, Enseñada secondary right. Auto-opens on the first waiting question."
  navigation: browsing mode (3 tabs; ask lives in the header) vs lesson mode (full-screen, step nav); never coexist
  workshop_landing: "Public /workshop. Thrive webinar skin, one 680px column, html lang=es. Inline form in the first viewport (Olly/Brunson archive pattern): kicker, facts, date, name/email, privacy line, repeated CTAs. Liberty is an img under a navy wash that darkens toward the form. IPA as a list, not three cards. No popup, no phone. Open Sans. Not paper, no tab bar."
  evaluacion_classic: "Public /evaluacion (Slice 97a). Classic WordPress-quiz skin scoped to .evaluacion-classic, html lang=es, Open Sans, one 560px column, no tab bar or app nav. #fafafa page, navy #202f60 headlines, #363942 labels. #4dc082 is the progress fill only; #217a2e carries text, CTA, borders, focus; #7fd5ac is a selected-option tint only. Header (quit X + progress bar) and option card are PROPOSED, pending Kyle. Slice 97b adds a 64px green-outline audio button (disabled with Audio pendiente when the file is missing) and Tu oído listening rows, also PROPOSED."
---

# Design System

> This is the source of truth for all visual decisions in the app.
> Every component must use these tokens. Do not invent new colors, spacing, or sizing.
> If a value is not defined here, **do not invent it**: ask Kyle first. Approved additions and
> changes are written here first, then used. Unapproved values in code are drift.

## Theme: Paper Light

The app uses a warm "paper" light theme, inspired by Kindle's Sepia mode and the feel of a premium educational journal. No dark mode yet. No pure white backgrounds for reading areas.

The personality is grounded, intellectual, and tactile. A trusted mentor, not a gamified app. Minimalist with a tactile twist: organic colors, subtle structural lines, a warm low-strain reading environment.

## Color Tokens

### Backgrounds
| Token | Value | Usage |
|---|---|---|
| `--paper` | `#faf6f0` | Main background everywhere. Never pure white for reading areas. |
| `--paper-header` | `rgba(250, 246, 240, 0.95)` | Sticky header background (with backdrop blur) |
| `--paper-line` | `#d5c3b8` | Borders, dividers, 1px outlines on cards (notebook ruling) |
| `--surface` | `#ffffff` | Cards, bottom sheets, modals (white lifted off paper) |
| `--surface-hover` | `#f2ede4` | Hover/active state for surface elements (paper pressed) |
| `--audio-bg` | `#f2ede4` | Audio player background (warm tint to distinguish from text) |
| `--audio-border` | `#d5c3b8` | Audio player border |

### Text
| Token | Value | Usage |
|---|---|---|
| `--text-primary` | `#2d2a26` | Story text, headings (dark warm neutral, not pure black) |
| `--text-secondary` | `#51443c` | Labels, metadata, secondary content |
| `--text-muted` | `#76685f` | Timestamps, hints, placeholders. Dark enough for 4.5:1 on paper and on the audio bar |
| `--text-accent` | `#6f4627` | Links, interactive text, audio controls (terracotta) |
| `--text-accent-dark` | `#543013` | Pressed/active accent state (deep terracotta) |

### Brand / Accent
| Token | Value | Usage |
|---|---|---|
| `--accent` | `#6f4627` | Primary buttons, active progress dots, audio progress fill (terracotta) |
| `--accent-hover` | `#543013` | Hover state for accent elements (deep terracotta) |
| `--accent-soft` | `#ffdcc5` | Accent backgrounds: tooltips, highlights (light terracotta) |
| `--accent-softer` | `#fff8f3` | Very light accent backgrounds |
| `--secondary-accent` | `#506354` | Completion indicators, secondary highlights (moss green) |
| `--secondary-accent-soft` | `#d0e5d2` | Light moss backgrounds |
| `--paper-dot` | `#c4a574` | Inactive progress dots (warm gold) |
| `--paper-dot-done` | `#8b7355` | Completed progress dots (darker earthy tone) |

### Feedback Colors
| Token | Value | Usage |
|---|---|---|
| `--success` | `#506354` | Correct answers, "done" states (moss green, earthy) |
| `--success-bg` | `#d0e5d2` | Success backgrounds (light moss) |
| `--error` | `#ba1a1a` | Incorrect answers, errors (clay red, not bright) |
| `--error-bg` | `#ffdad6` | Error backgrounds |
| `--warning` | `#644c23` | Warnings (earthy amber/ochre) |
| `--warning-bg` | `#f5e6c4` | Warning / "moved word" highlight backgrounds |

## Typography

### Font Families
- **Headlines and story text:** Lora (serif, literary, "printed book" quality)
- **Letter block inside a story:** italic system Palatino stack (`Iowan Old Style`, Palatino, `Palatino Linotype`, `Book Antiqua`, Georgia). No extra download.
- **UI labels, navigation, metadata:** Roboto Flex (structured, precise, functional)
- **Monospace (IPA):** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

Two downloaded families (Lora + Roboto Flex). The letter stack and monospace are system fonts.

### Font Performance
Self-host both fonts using `next/font` with `font-display: swap` to prevent flash of unstyled text. Load only the weights specified below. The target audience is on phones in Latin America, arriving from WhatsApp links, potentially on slow connections. Do not load additional font weights.

### Type Scale
| Token | Font | Size | Weight | Line height | Usage |
|---|---|---|---|---|---|
| `headline-lg` | Lora | 24px | 700 | 32px | Story title, one per screen |
| `headline-md` | Lora | 18px | 600 | 24px | Section headings, step titles |
| `story-body` | Lora | 18px | 400 | 32px | Story text (generous size + line height for learner comprehension) |
| `story-letter` | Palatino stack, italic | 18px | 400 | 36px | `[[letter]]` block. 20px left padding, 1px paper-line rule. First line flush, later lines 24px text-indent. Inherits text color. |
| `story-english` | Roboto Flex | 18px | 400 | 32px | English under Spanish in Traducción. Same size as story-body, sans so the two languages do not blend. |
| `body-main` | Lora | 16px | 400 | 28px | General body text, callouts |
| `nav-ui` | Roboto Flex | 16px | 500 | 24px | Navigation labels, button text |
| `label-md` | Roboto Flex | 14px | 600 | 20px | Section labels, instructions. Button labels are 700. |
| `label-sm` | Roboto Flex | 12px | 500 | 16px | Metadata, captions, timestamps |

### Headline tracking and button labels
- `headline-lg` and `headline-md` add `letter-spacing: -0.02em`. Do not go tighter on Lora; beyond that the serif gets twitchy.
- Button labels use Roboto Flex **700** (the `button_labels` row above). Other `label-md` uses (section labels, instructions) stay 600.

### Line Height Rules
- Story text (`story-body`): 32px line height on 18px text (1.77 ratio for reading comfort)
- UI text: 1.5 ratio
- Headings: 1.25 ratio

## Spacing Scale

Base unit: 4px. Use these values only. No arbitrary values.

| Token | Value |
|---|---|
| `base` | 4px |
| `xs` | 8px |
| `sm` | 12px |
| `md` | 16px |
| `lg` | 20px |
| `xl` | 24px |
| `2xl` | 32px |
| `3xl` | 40px |
| `4xl` | 48px |
| `5xl` | 64px |

### Grouping (proximity)

Space is how the layout says what belongs together. Titles are not required when two control groups are already obvious (kind vs level, date vs time). The gap has to say it.

Pick three steps on the scale, each one clearly larger than the last. Do not use the same gap for "inside this group" and "the next block on the page."

| Relationship | Default step | Meaning |
|---|---|---|
| Inside a group | `xs` 8px (sometimes `sm` 12px) | Sibling chips, buttons, or fields of the same control |
| Between sibling groups | `lg` 20px or `xl` 24px | Related, but not the same row (kind filters then level filters) |
| Before the next section | `2xl` 32px or `3xl` 40px | A new block (filters then the list, heading then a card stack) |

**Do:** keep in-group tighter than between-group, and between-group tighter than the section break. If you enlarge the middle gap, enlarge the section break too, so the ladder still reads.

**Don't:** stack two unlabeled chip rows with only `sm` (12px) between them. That looks like one wrapping set. Don't skip to `2xl` between sibling groups if the following section also uses `2xl`. Don't invent a fourth gap size off the scale.

Page layouts below may pin exact values. When they do, those win. When they don't, use this ladder.

## Sizing

### Touch Targets
- **Minimum:** 44 x 44px for all interactive elements (buttons, dots, icons)
- **Comfortable:** 48 x 48px for primary actions (play/pause, submit)
- Word spans in story text are exempt (they are text, not buttons)
- All touch targets must have adequate visual spacing around them to prevent accidental taps

### Border Radius
| Token | Value | Usage |
|---|---|---|
| `sm` | 8px | Small elements: badges, tags, chips |
| `md` | 16px | Cards, buttons, inputs, audio player containers |
| `lg` | 24px | Modals, bottom sheets, large content cards |
| `full` | 9999px | Step navigation buttons (pill-shaped) and circular elements (play button, progress dots) |

**Pill vs. Rounded Rectangle rule:**
- **Pill (9999px):** Step navigation buttons, the boolean-lens switch track on `/sounds` (Comparar con español), and the docked Guía de sonidos capsule (only while that title is off screen). The bottom arrows in the lesson flow ("← El cuento", "Comprensión →") stay pills. Nothing else.
- **Rounded rectangle (16px):** Every other button. Task actions: submit, reveal, record, retry, play.
- **8px:** Small elements only: badges, tags, chips.
- Do not mix shapes within the same functional category. All task buttons are 16px. All step nav buttons are pills.

### Elevation
Depth is conveyed through **tonal layering** and **low-contrast outlines**, not shadows. The "flat paper" metaphor.

- **Level 0 (Base):** The paper background (`#faf6f0`).
- **Level 1 (Cards):** White (`#ffffff`) surfaces for cards and input areas. No box-shadow. Edges defined by 1px `--paper-line` border.
- **Interaction:** On press or active state, shift background to `--surface-hover` (`#f2ede4`). No shadow, no vertical displacement. Mimics paper being pressed.
- **Sticky elements only** (sticky audio player, sticky header, sticky step-nav glass bar): may use a subtle shadow (`0 4px 12px rgba(0,0,0,0.06)`) to separate from scrolling content. This is the only exception to the no-shadow rule.

## Layout

### Core Principle: One Layout, Not Two

The app is a mobile app that breathes on desktop. There is no separate desktop layout. The same mobile layout is centered on wider screens with a constrained content width. Think Instagram Web or WhatsApp Web, not a traditional multi-column website. **One scoped exception:** the teacher dashboard (`/teacher/*`) is desktop-first 3-column — see the "Teacher Dashboard" section. That exception never applies to student-facing routes.

This is deliberate:
- The audience is mobile-first. Desktop users are teachers reviewing or the occasional student on a laptop.
- Story text at 1440px width is unreadable (line length too long). The 672px column constraint is a readability requirement, not a style choice.
- One layout means half the bugs, half the testing, and one set of rules for the coding agent.

### Breakpoints
- Mobile: < 600px (primary target, 375px)
- Tablet: 600px - 1024px
- Desktop: > 1024px

### Content Width
- All content (story, practice, dashboard, tools): max-width 672px (`max-w-2xl`), centered with `mx-auto`
- Story text optimal line length: 65-75 characters (the 672px constraint achieves this at 18px font)
- Exception: the sounds grid expands wider (see Desktop Adaptations below)
- Horizontal padding: 20px (mobile/tablet), 24px (desktop)

### Desktop Adaptations

On screens wider than 1024px, the layout does NOT change structurally. The same mobile layout is centered. The following adjustments add breathing room without changing the architecture:

**Tab bar (desktop):**
- Still at the bottom of the screen, but constrained and centered: max-width 480px, rounded corners (24px radius), 16px margin from bottom and sides. Looks like a floating pill, not a full-width bar.
- Same 3 tabs, same icons, same labels.
- Page content clears the pill: 88px bottom padding (56px bar + 16px float + 16px gap) plus the safe area, so the last card is not covered.
- This is the only element that changes shape on desktop. Everything else just gets more side margin.

**Header (desktop):**
- Same 56px height, same layout, same content.
- Constrained to the 672px content width. The header does not stretch full-width on desktop. It matches the content column below it.
- The paper-header background fills the full width behind it (so the top of the screen isn't a different color), but the actual header content (wordmark, icons, lesson type, lesson name) is constrained to 672px centered.

**Sticky audio player (desktop):**
- Centered pill, 480px max-width, rounded corners (24px), 16px margin from the glass step-nav (or from the screen bottom when the page has no `.step-nav`). Same as mobile content but visually distinct as a floating element.
- Already specified in the audio player section.

**Sounds grid (desktop):**
- The ONLY content area that expands wider than 672px on desktop.
- Mobile: 2 columns. Tablet: 3 columns. Desktop: 4 columns.
- Grid max-width: 1140px on desktop (wider than the 672px content column, because a grid of small sound cards benefits from more columns).
- Each sound card stays the same size. More cards per row, not bigger cards.

**Dashboard (desktop):**
- Content stays in the 672px centered column. The greeting, progress card, lesson list, and practice summary do NOT go multi-column.
- Rationale: a single-column dashboard reads top-to-bottom like a status report. A multi-column dashboard invites scanning, which is the wrong mental mode for a progress page.

**Lesson pages (desktop):**
- All lesson content stays in the 672px centered column. Stories, comprehension questions, dictation, writing, exams.
- The progress dots, step nav arrows, and all lesson-specific navigation stay constrained to the content width.
- No sidebars, no secondary panels, no split views. The lesson is a focused single-column experience on every screen size.

**Bottom sheet (desktop):**
- The "Ver el texto" bottom sheet still slides up from the bottom on desktop.
- Max-width: 672px, centered horizontally.
- Same 75vh max height. Same drag handle.
- Alternatively on desktop: could appear as a centered modal (24px radius, elevated). Either pattern is acceptable. Pick the bottom sheet for consistency with mobile.

### What NOT to do on desktop (student app)
- No sidebar navigation in the student app. The 3-tab bar is the navigation. Do not add a left sidebar on desktop. **Exception:** the teacher dashboard (`/teacher/*`) has its own persistent left sidebar — see "Teacher Dashboard" below. The teacher exception NEVER applies to student-facing routes.
- No multi-column dashboard. The dashboard is a single column.
- No full-width header content. Header content is constrained to 672px.
- No split-view lessons. No secondary panel showing the story text alongside the questions. The bottom sheet is the cross-reference mechanism on all screen sizes.
- No wider story text column. 672px is the max for readability. Do not let stories stretch wider on desktop.

## Public marketing routes (`/workshop`)

**Deliberate exception to Paper Light.** `/workshop` and `/workshop/gracias` follow Kyle's Thrive webinar ([live page](https://www.profekyle.com/webinar-no-congelarte-mas/)), with phonetic-signup proof of a simple lead form ([live page](https://www.profekyle.com/signup-phonetic-training/)): Statue of Liberty photo (`<img>` in a top band, cropped to the statue, navy wash becoming solid behind the form; thanks page does not load the photo), navy `#202f60` date card, coral `#cc333d` CTA (AA with white), the form on the photo (not a white band), then a gray learn list with coral IPA circles in a row, not three floating cards. Bio portrait: circular crop with a 4px `#202f60` ring. Document language is Spanish (`html lang=es`). Open Sans. Conversion order matches archived free-registration funnels (Olly, Brunson challenges): kicker, title, event facts, date card, then the form. No "Cuándo" label. The date stays above the fields. Privacy line, link to profekyle.com política de privacidad (and terms in footer), repeated CTAs. This is a registration lander for ad traffic, not a short ad itself. One 680px column at every width. No popup, no phone field, no two-column hero. Not paper, no tab bar. Student and teacher routes never import this skin.

## Public evaluation (`/evaluacion`, classic skin)

**Deliberate exception to Paper Light** (Kyle, Q13 + Q16, 2026-10-30). The placement quiz wears the classic WordPress evaluation look ([legacy badge](docs/design-overhaul/ref-quiz-badge-legacy.png)), scoped to `.evaluacion-classic` in `src/app/evaluacion/evaluacion.css`. Student and teacher routes never import it. Structure is the app's lesson mode without app chrome: one 560px column, no tab bar, no app nav. Spanish UI (`html lang=es`), English test content. Open Sans 400/600/700 via the same `next/font` loader as `/workshop`.

| Token | Value | Use |
|---|---|---|
| `--ev-bg` | `#fafafa` | Page |
| `--ev-surface` | `#ffffff` | Cards, options, inputs |
| `--ev-navy` | `#202f60` | Headlines, prompts |
| `--ev-label` | `#363942` | Body and labels |
| `--ev-muted` | `#62697d` | Notes, rule lines, No sé |
| `--ev-line` | `#dddddd` | Card and option borders |
| `--ev-fill` | `#4dc082` | Progress fill only |
| `--ev-green` | `#217a2e` | CTA fill, green text, selected border, focus ring, progress track border |
| `--ev-tint` | `#7fd5ac` | Selected-option tint only (22% mix into white), never text or a boundary |
| `--ev-wrong` | `#b3261e` | Review: your wrong answer (always with an icon) |
| `--ev-draft` | `#8a5a00` | Dev-only borrador badge |

Radius: 10px cards and options, 14px CTA, 9999px progress bar and quit hit area. Spacing on the 4px scale (12 between options, 24 between screen blocks, 40 between result sections). Motion: 200ms fade + 8px rise on screen change. The progress fill scales from the left edge (`scaleX`), it does not animate width. `prefers-reduced-motion`: screen changes keep a short fade and drop the rise. The progress fill snaps.

Screens: splash (Kyle's old-quiz title "La Evaluación Rápida de Tu Inglés", 40px, 52px from 640px; lead; one CTA, or Seguir donde iba + Empezar de nuevo when an attempt is open), opener (5 Kyle-copy rows), question, transition (centered title + body + Seguir), result (eyebrow, headline, sticky tabs Gramática / Sonidos / Respuestas, Circle offer text only for A2+ tracks, then **Quiero más información** (Superpack for beginner/A1, WhatsApp for A2+ when configured), retake). Email capture hidden for now; `/api/evaluacion/email` stays for a later slice. Gramática and Sonidos put one intro sentence between the section title and the cards. Cards name the problem only. The review lists wrong answers first; correct answers stay collapsed in a `<details>` with a count. Loading skeleton and error with retry stay. No score anywhere. No share step.

**PROPOSED patterns (pending Kyle, not yet approved):**
- **Quiz header:** sticky, 56px, 1px bottom border. 44px quit X on the left (confirm before leaving; answers stay saved), a 12px progress bar (white track, 1px `--ev-green` border, `--ev-fill` fill), then `n/total` tabular count. Progress counts the current pass only (the quiz is adaptive, so there is no global total).
- **Option card:** full-width radio label, 56px min height, 20px ring mark on the left. Selected: 2px `--ev-green` border, `--ev-tint` wash, filled mark. "No sé" is always last, muted italic. Siguiente sits in a sticky footer and stays disabled until a choice is made. The opener reuses the card as plain buttons (tap = choose).
- **Result tabs:** sticky under the headline, three equal text buttons (Gramática, Sonidos, Respuestas), 48px tall, 2px `--ev-green` underline on the selected one. Respuestas holds the full review. Below the panel: Circle offer text for A2+ only (hidden on beginner/A1), then the two result actions (filled **Quiero más información**, outlined retake) in one group with 12px between them.
- **Minimal-pair audio button (Slice 97b):** full-width, 64px min height, 14px radius, 2px `--ev-green` border, white fill, green Volume2 + "Escuchar". Autoplays once per item; replays on tap. Missing file: disabled (`--ev-line` border, muted text) with "Audio pendiente. Elige la que te parezca." under it. The two words below are the same option cards, no "No sé".
- **Listening rows ("Tu oído", Slice 97b):** reuse the miss-map row. IPA pair on the left ("/b/ y /v/"), under it "Dije «x», escuchaste «y»." in `--ev-label` and the miss count in `--ev-muted` 14px; `Clase: Pronunciación` on the right. A clean pair shows Check + "Bien" in green instead.

## Teacher Dashboard (`/teacher/*`)

**Deliberate exception to "One Layout, Not Two."** The student app is mobile-first single-column. The teacher dashboard is desktop-first 3-column. Kyle uses it at his desktop, often mid-Zoom. The two rules never mix: teacher layout patterns must not leak into student routes, and student single-column rules must not be applied to `/teacher/*`.

### Shell (all `/teacher/*` pages)

Three columns, full viewport height, no bottom tab bar (the student 3-tab bar does NOT render on teacher routes):

- **Left rail — fixed 240px.** Persistent nav, identical on every teacher page. White surface, 1px `--paper-line` border on the right edge. Items top to bottom: *Este mes* (default, `/teacher`), *Grupos* (all courses incl. archived), *Estudiantes* (global roster/search), *Analíticas* (group histórico: lookups, errors, sounds), *Evaluación* (`/teacher/evaluacion`, public-quiz funnel: started, finished, still open, completion rate; placement and opener counts; worst grammar items and listening pairs. No emails, no guest list), *Contenido* (`/teacher/content`, catalog editor). Rail items are square on the left (flush to the rail) and `rounded-card` on the right. Active item: `--surface-hover` background plus a 3px terracotta left border on that square edge, never a separate unclipped bar against the curve. That wash is one element. It moves to the active row in 200ms `--ease-smooth-out` (transform, width, height). Text color changes immediately. `prefers-reduced-motion`: the wash jumps. Lucide icons (`home`, `users`, `search`, `bar-chart-3`, `clipboard-list`, `book-open`). Rail bottom: teacher name/email + "Ver app como estudiante" link. UI language: Spanish.
- **Center — fluid, min-width 0.** The main view for the current route. Horizontal padding 24px. Content max-width 960px (NOT 672px — tables, grids, and multi-card rows benefit from width; the 672px rule is a story-readability rule and stories never render here). **Exception:** the writing correction screen (`/teacher/classes/.../submissions/...`) is prose. Original text, corrected textarea, and student preview sit in the same 672px (`max-w-2xl`) reading column as student writing. Nested pages with a meta line use one toolbar row: 32px back chevron (44px hit, `aria-label` Volver), `label-sm` meta on its right, primary action on the opposite side. The `headline-lg` title sits 12px below that row, full width. Catalog edit pages have no meta line, so that chevron sits on the title row, 8px to the left, top-aligned with the headline. Top-level tabs have no chevron. Their action stays on the title row.
- **Right context panel — 360px, collapsible.** Details for the item selected in the center column (e.g., selected class → attendance grid, recording URL, session time, "Ver como estudiante"). White surface, 1px `--paper-line` border on the left edge. On screens < 1280px the right panel is a slide-over: it enters from the right and leaves back to the right, 200ms `--ease-smooth-out`, with the scrim fading on the same timing. From 1280px up it is the third column: the column width eases from 0 to 360px over that same 200ms, and the panel stays pinned to the right edge so it is revealed from the right. The panel stays mounted until the exit finishes. `prefers-reduced-motion`: it appears and disappears with no slide. The shell degrades to 2 columns (rail + center) below 1024px; the rail collapses to an icon-only 64px strip. Mobile (< 600px): rail becomes a top bar with a menu button opening a full-screen nav sheet. Teacher pages are usable but not optimized below 1024px.

### Visual language

Same Paper Light theme, same tokens, same type scale as the student app (Lora headlines, Roboto Flex UI labels). Same tonal elevation: white cards on cream paper, 1px `--paper-line` borders, no shadows except sticky elements. Buttons: rounded-rectangle 16px (the pill shape stays reserved for lesson step nav). Teacher observation chips (Notas de clase and the student page) use the 8px tag radius: `surface-hover` fill, 1px `--paper-line` border, and a Lucide X inside a 44px hit area. On the student Ficha page, Observación is three labeled fields in one desktop row (same input chrome as other teacher forms), not one fused Etiqueta. Touch targets 44px still apply — Kyle clicks fast mid-class. Teacher create/delete confirms (Nuevo mes, Nueva clase, Borrar mes) are centered `<dialog>` lightboxes (`rounded-sheet`, dimmed backdrop), not inline cards that push the page down.

### Key screens

- **Este mes (default):** current calendar month, plus unarchived future months so generating next month early does not empty the board. Header is `TeacherPageHeader` (`headline-lg` title, one `body-main` line, action on the right); **Nuevo mes** is a secondary button there and primary only in the empty state. One `rounded-sheet` card per group (course), in three stacked zones divided by 1px `--paper-line`:
  1. **Today band** (only when the group has class today): `--accent-softer` fill. Left: `label-md` "Hoy · Tipo: título", then `headline-md` "Empieza en 5h 39m" / "En clase ahora" / Lucide Check + "Clase terminada". Right: **Abrir la clase** (primary) and **Entrar a Zoom** (secondary), visible all day, not only from T-10. Live-only types make Zoom the primary. No `zoom_url`: a "Falta el link de Zoom" text link. After class with no recording: "Falta la grabación. Pégala aquí." That group sorts first.
  2. **Group** (the click target): name (`headline-md`), one `label-md` meta line (theme · level · days and time · students), and `Siguiente: Tipo: título · fecha` unless the next class is today's. Chevron link to the group page on the right.
  3. **Readiness:** Lucide Check (moss) + "Las 8 clases tienen contenido.", or Lucide CircleDashed (terracotta) + "Falta contenido:" and one terracotta link per class ("Clase 8 · Examen"), each to `/teacher/classes/[id]?clase=[sessionId]`, which opens that class in the group page panel.
  Selected card: 1px `--accent` border and `--surface-hover` on the group zone. Never a curved side bar. The standalone class-day card is not used on Este mes. Clicking a group opens the right panel: name, level · students, Entrar a Zoom text link, **Las clases** (8 rows in a `rounded-card` list: number, type, title · short date, Check or CircleDashed + Falta/Por elegir; today's row on `--accent-softer`), then **Abrir grupo** (secondary). The panel stays click-to-open (Kyle, 2026-10-26). Panel chrome on every teacher page: close button at every width, Escape closes it (unless a `<dialog>` is open), focus moves into it on open, and closing clears the selection that opened it. If no unarchived current or future course exists: empty state "Próximo mes en preparación" with a **Nuevo mes** button that opens the Slice 60 wizard (Nivel → Mes → Patrón → Nombre + optional Tema → Generar). On Patrón, under the weekday chips, a Monday-first month grid lets Kyle tap the first class. Chosen weekdays stay tappable (including the previous month's last three days when they match). The eight class days fill in terracotta from that start. A closing class can land in the next month's first two weeks and still belongs to this month. **Mover una clase** uses that same grid for one holiday shift: tap the class, then the new day. The list under the grid marks that day "(movida)". **Volver al patrón** restores the generated dates. The hour copies last month's roster at that same Eastern clock. A one-line note under Hora says so.
- **Group page (`/teacher/classes/[id]`):** `TeacherPageHeader`. Toolbar row: back chevron, then `label-sm` meta (level · days and time · students), **Nueva clase** (primary) on the opposite side. Group name (`headline-lg`) on the next line. Under it, one quiet settings line: **Tema** as text with a 44px Pencil (Editar opens an inline input + Guardar + Cancelar; Escape cancels) and **Zoom** as the hyperlink + X (input + Guardar inline when empty). Then today's band (same as Este mes, standalone `rounded-sheet`), then the Clases / Estudiantes tabs. The month roster lists paying students, plus anyone paused or cancelled who already attended at least one class this month. Zero-attendance paused or cancelled students stay off. Next month still enrolls paying students only. Tabs and sort chips are `rounded-card` with a 1px border; active is `--accent` border + `--accent-soft` fill + accent text, never a filled terracotta button. **Borrar mes** is a muted text link at the bottom of the page, after a 1px divider. Never next to the title.
- **8-class strip:** the month's 8 sessions as one `rounded-sheet` list, one row per class. Left (the click target): `label-sm` "Clase N · Tipo · Mon, Oct 26, 8:00 PM" ("Hoy · " first on today's row), the title (`label-md`), then one status line: Check (moss) **Contenido listo**, or CircleDashed (terracotta) **Sin contenido** / **Por elegir**; after class, Check **Grabación** or CircleDashed **Falta la grabación**; once started, "Asistieron 6 de 9" (roster only). Right: **Elegir contenido** / **Por elegir** when needed, a compact **Copiar link** (Lucide Link, `label-sm`), and a chevron to the sesión page. Today's row sits on `--accent-softer`. The selected row gets a 1px inset `--accent` ring that follows the list's corner radius. Selecting a row (URL `?clase=`) opens the right panel: type, title, date, **Abrir la clase** + Copiar link, notes, Cambiar tipo (when allowed), Grabación, Respuestas (Desbloquear), Asistencia "N de M" with the toggles, and **Quitar clase** as a muted link at the bottom. Attendee names and destructive actions live only in the panel.
- **Grupos:** all courses, current first, archived below under "Meses anteriores". If a group has class today, the Este mes today band (standalone, with the group name in its first line) sits above the list. Each row shows theme when set. Archived months are fully browsable read-only, EXCEPT the theme field, recording URLs, and attendance stay editable (recordings are pasted day-after-class; attendance is often fixed late; themes are often named late). Inside a group, the monthly Zoom field is an input until saved, then a terracotta text hyperlink (underline on hover) with an X to clear it and paste another. It must not look like an input or a ghost button. Estudiantes is a card grid (1 col mobile, 2 tablet, 3 desktop). Not a full-width stacked list. Each card is one link to the student page: name, "Asistencia: N de M", "En la app: fecha" or "Sin actividad en la app.", chevron. No buttons on the card. **Mover a Pre-intermedio / Intermedio** and **Quitar de clase** live in a **Grupo** section at the bottom of the student page and return to the group page when done. The global Estudiantes tab stays a searchable list.
- **Sesión (`/teacher/classes/[id]/sessions/[sessionId]`):** same toolbar as the group page. Back chevron, group name (`label-sm`, link to the group), compact **Copiar link** on the opposite side. Session title underneath, then the date. Under that, **Preguntas** is a disclosure card (not a lightbox). Header is three columns: `headline-md` **Preguntas**, a centered count chip of unaddressed asks (`rounded-small`, tabular-nums; `--accent-softer` when waiting), and a 44px chevron. Empty: Lucide `CircleHelp` plus "Todavía no hay preguntas." Open items: student name (`label-md`), phrase (`body-main`), one `label-sm` meta row (surface · time), **Enseñada** as a secondary 16px button on the right. Auto-opens when the first waiting question arrives.
- **Estudiantes:** invite form first, then searchable global roster across groups. Student card: name, email, current group, attendance history, writing submissions with WPM trend, "cambiar de nivel" action (existing roster-move behavior). Course student detail (`/teacher/classes/[id]/students/[studentId]`): breadcrumb + name, Observación (tag form), **Ficha** (five stacked blocks, always present), then the per-session list. Ficha blocks: Banderas activas, Errores frecuentes, Palabras que no entendió (No entendí rollup, merged by word), Sonidos débiles (`.ipa-text` monospace, not tappable, no scores), Tus observaciones. Empty copy is muted `text-sm` paragraphs. No new tokens. No percents or trends in Ficha.
- **Analíticas:** Histórico del grupo. Course link-tabs (`?course=`, default = newest session). Three count-only blocks (no percents, no averages): **Palabras más consultadas** (`word_lookups`, all-time for that roster, palabra / estudiantes / veces), **Errores frecuentes** (sticky error flags merged with `check_answer_error` events, display name / estudiantes / señales), **Sonidos débiles** (sticky phonetic flags, IPA + name / estudiantes). List chrome is the session ordered-list card (`rounded-card`, `paper-line` divide). Sound rows with ≥3 students use `surface-hover` plus the label **candidato para banco de sonidos**. Empty copy is muted `text-sm`. Attendance rates and engagement scores stay out (institute-admin territory).
- **Evaluación (`/teacher/evaluacion`):** public quiz funnel, not a group. `TeacherPageHeader`. Four metric cards (Empezaron, Terminaron, Siguen abiertas, Tasa de término). The rate is finished / (finished + still open); Superpack redirects are a muted line under the row and stay out of the rate. That percent is the exception to Analíticas' no-percents rule. Then two list cards (Resultado as A1–B2 plus Asentado / Tope / Base; Cómo empezaron) and, on a wide column, Preguntas and Sonidos side by side (stack under 1024px). Ranked rows need 5 answers, worst miss % first, cap 20. No emails, cookie hashes, IPs, or attempt list. Empty: "Todavía no hay evaluaciones."
- **Contenido (`/teacher/content`):** `TeacherPageHeader` (title + one line; no primary on the right). Catalog edit pages (`/teacher/content/.../[id]`) put the back chevron on the title row, 8px to the left of the `headline-lg` title. Conversation questions are one paste field (Doc list or one question per line) with a numbered preview; minimum 3. Four secondary create links (escritura, examen, presentación, conversación). Cursos autoguiados and Productos are terracotta text links on the muted import line, not in the create row. Kind and level chips stay; chips are `rounded-card` with a 1px border (active: `--accent` border + `--accent-soft` fill + accent text), matching the group-page tabs. Gaps follow Grouping (proximity): 8px inside a row, 20px between kind and level, 40px before the list block. Above the list: count on the left ("51 lecciones") and Ordenar on the right (Recientes, Nombre, Tipo, Nivel). Not a column-header table. Each row: `label-sm` "Tipo · Nivel", then the title (`label-md`); extra meta (word count only when > 0, theme, question count) on the right. Hide "0 palabras". Stories are not created here (import pipeline). Trash on each row for catalog admins (`CATALOG_ADMIN_EMAILS`): blocked if any `course_sessions` row still references it, including archived months; confirm lists non-zero children. The delete cell is a full-height strip (no inset rounded chip). Title hover is `--surface-hover`; delete hover fills that strip with `--accent` and a white icon (`--surface`). Nueva clase for writing/exam/conversation: Nueva lección (compose) or Usar una anterior (copy, then assign). Presentation still picks the existing row. Exam editor: paste English-only vocab, Task 1 `(español)` parentheses, bare Task 2/3 lines. Answers optional at create. Collapsible **Respuestas (después de clase)** plus **Copiar respuestas de la clase**. Live preview shows the first 3 student items per task.

### Attendance (interaction rules)

- Binary: asistió / no asistió. Plus an "auto" marker on rows pre-filled from session-link clicks during the 90-min window. Manual override after class and on Zoom-only classes. During a live app class, a session-link click still marks attended.
- Two surfaces, same data: (1) class page Estudiantes list, each row a 44px toggle plus the existing opened/on-time line; (2) group-page right panel when a class is selected in the 8-class strip. Do not show both at once (no panel copy on the class page).
- Auto-save on every tap. No submit button, no unsaved state. Mid-Zoom: any extra friction is a bug.
- Recording URL uses the same chrome as the monthly Zoom field: paste + Guardar, then terracotta hyperlink + X. YouTube only.

## Component Patterns

### Buttons
Three button variants plus the step navigation pill.

**Primary (filled):**
- Background: `--accent` (terracotta #6f4627)
- Text: white
- Padding: 12px 20px
- Radius: `md` (16px)
- Hover: `--accent-hover`
- Font: `button_labels` (Roboto Flex, 14px, **700**)
- Min height: 44px

**Pressable primary (scoped, approved 2026-12-09):** Drill Lab primaries (Comprobar, Siguiente) and recovery-strip action buttons ONLY. Never the join hero, Inicio cards, lesson walls, step nav, or any other primary; those stay flat.
- Border: 2px solid `--press-ink` (new token in globals.css, value `#2d2a26`, same as `--text-primary`)
- Shadow: `--press-offset` (new token in globals.css, value `3px 3px 0`), color `--press-ink`
- Hover: `translate(1px, 1px)`, shadow `2px 2px 0`; background to `--accent-hover`
- Press: `translate(3px, 3px)`, shadow gone. 120ms ease on transform and box-shadow only. This replaces the 0.97 scale press on these two buttons.
- Disabled: opacity .4, no shadow, no transform
- `prefers-reduced-motion`: no transform; the shadow appears and disappears with state

**Secondary (outlined):**
- Background: transparent
- Border: 1px solid `--paper-line`
- Text: `--text-primary`
- Same sizing as primary
- Radius: `md` (16px)

**Text / Icon (ghost):**
- Background: transparent
- Text: `--text-accent`
- Radius: `md` (16px), same as primary/secondary. Hover fill is never a sharp rectangle.
- Padding: icon-only is a 44×44 hit area with the icon centered. Text ghosts use 12px horizontal padding (`px-3`) so the hover fill is not flush to the glyphs.
- Min size: 44x44px touch target
- Hover: subtle background (`--accent-soft`)
- Active: background shift to `--surface-hover`

**Step Navigation (pill):**
- Background: `--surface` (white) with 1px `--paper-line` border, OR `--accent` for the primary next-step action
- Text: `--text-primary` (secondary) or white (primary)
- Radius: `full` (9999px)
- Padding: 12px 24px
- Min height: 44px
- Contains: chevron icon + step label (e.g., "Comprensión →")
- Used ONLY for the bottom navigation arrows in the step flow

**In-flight primary (`ActionButton`):**
Server-hitting primaries stay the **same 44px control**. On tap: `disabled`, `aria-busy`, label becomes the in-flight verb. No spinner-only void. No second toast system. `prefers-reduced-motion`: no extra animation on the button.

| Idle | In flight | Brief success (when the view stays) |
|---|---|---|
| Guardar | Guardando... | Guardado |
| Entregar | Entregando... | Entregado |
| Enviar / Mándame el código | Enviando... / Mandando... | (next view) |
| Comprobar | Comprobando... | (inline result) |
| Revisar pronunciación | Revisando... | (inline result) |
| Entrar / Intermedio / Pre-intermedio | Entrando... | (next view) |
| Invitar | Invitando... | (inline message) |
| Iniciar | Iniciando... | (next view) |
| Borrar / Sí, borrar | Borrando... | (next view) |
| Generar / Crear curso | Creando... | (next view) |
| Sí, a … | Moviendo... | (next view) |
| Cerrar sesión | Cerrando... | (next view) |
| No entendí | Guardando... | Listo |
| Guardar tarjeta | Guardando... | (inline "Guardada en tus tarjetas.") |

Failure: existing "Algo salió mal" plus retry. Skip pure client toggles (play/pause, step pills that only change local step).

### Inputs (textareas, text fields)
- Background: `--surface` (white)
- Border: 1px solid `--paper-line`
- Radius: `md` (16px)
- Padding: 12px
- Focus: border thickens to 2px, color shifts to `--accent` (terracotta)
- Placeholder: `--text-muted`
- Font: `body-main` (Lora, 16px)

### Selects
Same chrome as text inputs. Hide the native disclosure arrow. Draw a 16px chevron (`--text-secondary`) as the caret. Place it `--select-caret-inset` (`md`, 16px) from the right edge, never flush to the rounded border. Extra right padding is inset + caret + 8px so the value never runs under the arrow. Change `--select-caret-inset` in `globals.css` when the caret needs to move; do not tweak one `<select>` in isolation.

### Cards
- Background: `--surface` (white)
- Border: 1px solid `--paper-line`
- Radius: `lg` (24px)
- Padding: 16px (mobile), 20px (desktop)
- No box-shadow (tonal layering only)

### Lists
- Items separated by 1px horizontal rules (`--paper-line`)
- Avoid chevron icons unless the list item is strictly navigational
- Let layout and typography imply interactivity

### Step instructions (`StepInstructions`)
Always-visible how-to for `kind=story` steps, the `kind=dialogue` read step, video summary (Traducción) steps, presentation cycle steps (Vocabulario / Preguntas / Video / Respuestas), Movie Talk steps except Fin, the conversation page, and music class steps. Dialogue Comprensión / Personal / practice inherit story copy. Lives in the scrolling content column, never in the sticky header or dot nav.

- Title: step name from `LESSON_COPY`, `DIALOGUE_READ_COPY`, `VIDEO_SUMMARY_COPY`, `PRESENTATION_COPY`, `MOVIE_TALK_COPY`, or `MUSIC_COPY` (`headline-md`, `--text-primary`). This is the step heading ("Lee la historia", "El diálogo", "El Video", "Vocabulario", "El artista"), not the lesson title from the header. Same row, right side: a 44px ghost `Info` control (`aria-label` **Cómo**) when the sheet has instructions, a note, or a why paragraph. Conversation has no steps: `hideTitle` puts **Cómo** on the one-liner row instead.
- Visible line: `line` from the copy module (`label-md`, `--text-secondary`). `lang="es"`. Words wrapped in `*…*` render as `<em>`.
- Sheet: the same bottom sheet as Ver el texto. No sheet title row: grabber, then close (top right), then body. Section heading **¿Qué hago?** (`label-md`, `--text-primary`, `h2`), then the full `instructions` list and the optional note (`body-main`, `--text-secondary`, 8px apart). Story note lead stays `font-semibold`, `--text-primary`. Then **¿Por qué?** with the full `why` paragraph. A step with no `why` shows only ¿Qué hago?.
- 16px gap (`mb-4`) before the why callout / activity.
- Optional `instructionsLive` replaces `instructions` during live class for Respuestas and Traducción. `lineLive` replaces `line` in those two steps. Review and self-learning use `instructions` and `line`. Conversation uses the same copy in live and after class.
- Why callouts stay `MicroExplanation`: accent-softer card, `label-md` (Roboto Flex 14px 600, `--text-secondary`), X only, one-time localStorage dismiss. The card shows `whyShort`, and only when `line` is also set. The long `why` stays in the sheet. Students see them in every mode (live and review). Teachers skip them. Story personal why stays omitted in classroom-live. Presentation keys: `presentation-vocabulario`, `presentation-preguntas`, `presentation-respuestas` (no video why). Video summary keys: `vs-video`, `vs-resumen`, `vs-traduccion`. Movie Talk keys: `movietalk-synopsis`, `movietalk-video`, `movietalk-dialogo`. Conversation key: `conversation` (one-time across all conversation classes). Dialogue read key: `dialogue`. Music keys: `music-bio`, `music-blind_listen`, `music-blanks`, `music-lyrics_meaning`, `music-truquitos_karaoke` (one-time across songs). `readStepCopy(kind)` picks `DIALOGUE_READ_COPY` vs `LESSON_COPY.story`.

### Welcome card (`WelcomeCard` + `WelcomeGate`)
First-run classroom orientation. Copy is `WELCOME_COPY` in `src/lib/lesson-copy.ts`. No schema.

- Card: white `--surface`, 1px `--paper-line`, `rounded-card` (16px), 16px padding. `lang="es"`.
- Title `headline-md`. Lead paragraph and closing line `body-main` `--text-secondary`. Disc list of its own (8px gap, 20px indent); bullet leads `font-semibold` `--text-primary`.
- One primary ActionButton **Entendido, vamos** (48px, full width). Writes `profiles.welcome_seen_at` for the signed-in account. A browser that already stored `welcome-seen` copies that onto the account and does not show the card again. If the save fails, the card stays and says "No pude guardar eso. Toca otra vez."
- The card is vertically centered in the open screen: on Inicio, the space under the header and above the tab bar; on a story lesson, the space under the sticky header. Text stays left-aligned.
- Inicio: `WelcomeGate` replaces the main column until dismissed. Teacher preview (`preview`) skips the gate.
- Story lesson (`kind=story` only): gate wraps the article under the sticky header and dots. Teachers and preview skip it. Dialogue, music, exam, and other lesson types do not get this card.
- Canonical route `/welcome` uses the same centered card in the browsing shell. Button goes to `/dashboard`. Nothing redirects students onto that URL.

### Progress Dots
- Inactive: 8px circle, `--paper-dot` (#c4a574 warm gold)
- Active: 12px circle, `--accent` (terracotta), subtle ring
- Completed: 8px circle, `--paper-dot-done` (#8b7355)
- Connecting line: 2px height, `--paper-line` (inactive) or `--accent` (completed)
- All dots: 44x44px hit area (visible dot centered in larger touch target)

## Audio Player Layout Rules

Before play, the story shows one control. After play starts, that control leaves and the sticky bar owns skip, speed, and seek. The two never sit on screen together.

### Opening control
- One 48x48px circle, `--accent` background, white Play icon, with the label "Escuchar" (`label-md`, `--text-secondary`) beside it.
- No card, no skip, no speed, no seek, no "Lee y escucha" status.
- If play fails: the story stays. A recovery strip (error fill) says "No pude cargar el audio." with one pressable **Reintentar** (40px). The opening play control stays and tries again too.

### Sticky Player (bottom of screen, after play starts)
- Container: `--audio-bg` background, top border 1px `--audio-border`, subtle shadow (sticky exception)
- Height: 64px total on mobile
- Layout: vertical. Seek bar (24px) on top, controls (40px) below.
- **Controls row must have horizontal padding: 12px left and right.** No element touches the screen edge.
- Controls row: `flex`, `items-center`, `justify-center`, gap 4px
- Element order: skip-back, play/pause, skip-forward, speed toggle, time
- Play/pause: 36x36px
- Skip/speed buttons: 36px wide touch target, 40px tall. Labels use `label-sm` (12px), not 11px.
- Time: 12px (Roboto Flex), right-aligned, `margin-left: auto`
- On desktop (768px+): centered pill, 480px max-width, rounded corners

### Seek Bar
- Track height: 4px visible, 24px touch target (transparent padding around it)
- Track background: a muted version of the accent color
- Fill: `--accent` (terracotta)
- Thumb: 16px circle, `--accent`, subtle shadow
- Works with touch (drag) and mouse (click/drag)

## Bottom Sheet (Ver el texto)
- Slides up from bottom. Enter **and exit** are 200ms `--ease-smooth-out` fade + slide (not a hard cut). Overlay fades with the panel.
- Background: `--surface` (white)
- Top radius: `lg` (24px)
- No shadow (tonal layering: white sheet on paper background, 1px border at top)
- Drag handle: 36px wide, 4px tall, `#d1d5db` (gray-300), centered, 8px top margin
- Max height: 75vh (leaves a strip at top so learner knows questions are underneath)
- Close: tap outside, swipe down, or X button
- `prefers-reduced-motion`: short opacity fade. No slide.

## Class vocab checklist

The last step of a class that has cards. Preply's word row (the word, then the example, status on the right) and NYT Cooking's quiet "add" text. Paper Light, not a pink list or a search field.

- One white card per row: `--surface`, 1px `--paper-line`, 16px radius, 12px between rows. No shadow.
- Inside the card: the English word, then the Spanish, then the sentence in `--text-muted`. The checkbox sits on the right, top-aligned, 44px.
- Selected, not saved yet: `--accent` border, `--accent` check, `--accent-softer` fill. Tapping again clears the selection.
- Already in the collection: `--success` on `--success-bg`. It stays checked and disabled.
- **Agregar a mis tarjetas** is the primary button under the list. It stays disabled until one unsaved row is selected.
- Teacher rows that came from a batch show "De la clase" or "De la conversación" in `label-sm`, `--text-muted`. Students do not see that line. A live tap has no line.
- Students get one MicroExplanation: "El vocabulario de esta clase, listo para tus tarjetas." Teachers do not.
- Empty teacher list: "Todavía no hay vocabulario de esta clase." Students never see that empty step.

## Word help sheet
Short paper sheet for a tapped word. Same family as Ver el texto, not 75vh.

- Height hugs content. Full width on a phone. On desktop, max 672px (the lesson column), wider than the 480px sticky player so they do not read as a matched pair. Cap ~45vh above the chrome.
- Tight stack: grabber, English head (the word, or the full expression when the tap is inside one) + close, then the gloss. Plain words: Spanish, POS in lowercase parentheses, IPA, ghost play. Expressions: Spanish, explanation when set, then the tapped word's IPA and play.
- Rises from the **viewport bottom behind** sticky audio (`z-index` 40) and `.step-nav` (`z-index` 35). Sheet stack is `z-index` 30. Overlay is full-screen so story text behind the frosted nav/audio dims the same as the rest of the page. Panel padding-bottom equals that chrome height so word copy is not hidden; the white sheet continues under the player and nav so its outline reads behind them. Nav and audio stay the same style and stay tappable.
- Grabber, tap outside, swipe down, Escape, or X. Focus trap while open. One sheet at a time.
- Motion: 200ms `--ease-smooth-out` fade plus a 24px rise, enter and exit, same as Ver el texto. Overlay fades on the same timing. Reduced motion: short fade, no slide.
- A plain word: English headword, then one gloss line (Spanish, POS in lowercase parentheses, IPA, ghost play), then No entendí, teacher flags. Do not auto-play audio. A teacher drag-selection does not open this sheet. That gesture shows the selection flag menu.
- A word inside a multi-word expression (`words.expression_id`): the whole phrase shares one `--accent-soft` wash, including the spaces between its words. Sheet head is `expressions.text`. Gloss is the expression's Spanish. `explanation` follows when it is set. IPA and play stay on the tapped word, on a second line that names that word, so they are not read as the phrase. No POS on an expression. Flags and No entendí stay on the tapped word. Same behavior for story, dialogue, Movie Talk, song lyrics, and any future lesson that stores expressions.
- **Guardar como tarjeta (Slice 101):** logged-in students (not teachers, not preview) on a story-backed lesson see a ghost Lucide `Plus` at the end of the first gloss row (same 44px ghost style as play, pushed right). It appears only when the gloss has Spanish and the tapped word sits in a sentence. Tap opens the confirm in the same sheet, under the gloss, above a 1px `--paper-line` rule: the sentence in Lora 16/28 `--text-secondary` with the word (or the whole expression span) in 600 `--text-primary`; then a quiet text **Cancelar** and a primary **Guardar tarjeta** (ActionButton, "Guardando...") on the right. Saved: the plus leaves and Check (`--success`) + "Guardada en tus tarjetas." stays. Reopening that word in the same lesson shows "Ya está en tus tarjetas." with no plus. Same word in the same sentence, saved again: "Ya está en tus tarjetas." A first-time MicroExplanation sits under the gloss ("El + guarda esta palabra y la frase donde aparece. Luego la practicas en el laboratorio.", dismissKey `flashcard-plus`) until the student closes it. The song bio sheet has no plus.
- Same component on story, dialogue, lyrics, bio, and taps inside Ver el texto.
- After a lookup, that word's dotted line becomes a 2px solid `--text-secondary` underline (`word-seen`). The 1px dotted `--paper-line` line on every other word stays. A teacher pronunciation underline stays 2px `--accent` and wins when both are on the same word. There is no control to clear the lookup line. The lookup row stays for the teacher. Logged-out / teacher preview: no writes.

## Motion
Shared names live on `:root` in `src/app/globals.css` (`--duration-*`, `--ease-*`, `--distance-*`, `--scale-*`, `--blur-*`). Use a name when the motion matches that name's job. Do not retune a specced duration just because another duration is nearby.

- Karaoke highlight: 200ms `--ease-smooth-out` on transform and opacity. Line height snaps. Reduced motion jumps.
- Sticky audio bar and character band: enter in 180ms `--ease-smooth-out`, 8px rise. Reduced motion: short fade, no rise.
- Step nav, keyboard open: slides off in `--duration-quick` (150ms) `--ease-smooth-out`. Reduced motion: no slide.
- Ver el texto, Cómo, and word help stay a 200ms `--ease-smooth-out` rise, enter and exit the same. Step content is 180ms `--ease-smooth-out`: the new step rises 8px and fades in, and the step that is leaving drops 8px and fades out. Header and progress dots stay fixed. Reduced motion on sheets and step content keeps a short fade and drops the slide.
- Exam Task 1 vocabulary uses the same disclosure as Preguntas: the panel height eases in 200ms `--ease-smooth-out` via `grid-template-rows`, and the card fades and rises 8px in 180ms. Enter and exit match. The list stays mounted. Reduced motion jumps.
- Dialogs (Nuevo mes, Nueva clase, Borrar, Elegir contenido, sound video, note lightboxes, presentation edit) scale from their own center, 250ms `--ease-smooth-out`, from `--scale-large` (0.96), plus a fade. The scrim fades. `prefers-reduced-motion`: fade only. Selection and Traducción note menus show immediately. Sheets are not part of this. The teacher side panel uses its own 200ms edge slide (phone) or column width (1280px and up).
- `--ease-bounce` and `--ease-bounce-strong` are on the scale and unused. No bounce, no rotation. No scale on chrome except a sound-chart cell (`.sound-card`), an enabled ActionButton (`.action-press`), the shared teacher buttons (`TEACHER_BUTTON_PRIMARY`, `TEACHER_BUTTON_SECONDARY`, `TEACHER_BUTTON_COMPACT`, `TEACHER_ICON_BUTTON`, same `.action-press`), the student tab links, and the lesson step buttons (`.step-nav-btn`). Exception: Drill Lab primaries (Comprobar, Siguiente) and recovery-strip actions use the pressable translate instead of the scale (see Buttons, Pressable primary). Trigger pop stays on dialogs (see Motion). Those presses scale to `--scale-medium` (0.97) for `--duration-quick` (150ms) with `--ease-smooth-out`. `prefers-reduced-motion` skips that scale. No bounce, no loop, no halo. Text links do not scale.
- Drill Lab: each new card (and the end screen) enters with `step-fade-in` at 150ms `--ease-smooth-out` (`.drill-card-enter`), shorter than step content so Enter, Enter never waits. The feedback line (Esa sí, Era, the error) fades in over 150ms with no movement (`.drill-feedback-enter`); its slot is reserved. Reduced motion: card fade only. A miss never shakes; graduation never celebrates.

## Step Transitions
- Fade + slight slide: 180ms `--ease-smooth-out`
- The new step rises 8px and fades in. The step that is leaving drops 8px and fades out over the same 180ms.
- No bounce, no rotation, no scale on the step itself. The step buttons scale to 0.97 while pressed.
- Only the content area transitions. Header and progress dots stay fixed.
- `prefers-reduced-motion`: a short fade, no slide, and no press scale.

## Icon System

Use **Lucide React** for all icons. Consistent thin stroke, uniform weight.
- Import pattern: `import { Play, Pause, SkipBack, SkipForward, Gauge, X, ChevronLeft, ChevronRight } from "lucide-react"`
- Icon sizes: 16px (compact/inline), 20px (standard), 24px (primary actions)
- Icons inherit text color by default. Do not hardcode icon colors — use `currentColor` or text color classes.
- Icons should feel like "ink" — the same color as the text they accompany.
- **Never use emojis as icons.** No "📖", "🎯", "✅", "🔥" in the UI. Use Lucide icons.
- **Never use text strings as icon substitutes** (e.g., "«10s"). Use SkipBack icon + "10s" text label.

### Standard icon mapping
| Concept | Lucide icon | Usage |
|---|---|---|
| Play audio | `Play` | Audio player, story playback |
| Pause audio | `Pause` | Audio player |
| Skip back 10s | `SkipBack` | Audio player |
| Skip forward 10s | `SkipForward` | Audio player |
| Speed toggle | `Gauge` | Audio player (0.75x / 1x) |
| Close / dismiss | `X` | Modals, bottom sheets, callouts |
| Previous step | `ChevronLeft` | Step navigation |
| Next step | `ChevronRight` | Step navigation |
| View story text | `BookOpen` | "Ver el texto" button |
| Check / done | `Check` | Completed steps, success states |
| Correct answer | `CheckCircle2` | Comprehension feedback |
| Incorrect answer | `XCircle` | Comprehension feedback |
| Volume / sound | `Volume2` | Audio-related elements |
| Microphone | `Mic` | Pronunciation recording |
| Info / explanation | `Info` | Micro-explanation callouts |
| Fullscreen | `Maximize2` | Classroom YouTube: student live view |
| Exit fullscreen | `Minimize2` | Classroom YouTube: student live view |

## Visual Hierarchy Rules

Every screen must have one clear focal point. The learner's eye should know where to land first.

### Weight System
| Level | Font | Size | Weight | Color | Usage |
|---|---|---|---|---|---|
| Primary | Lora | 24px | 700 | `--text-primary` | Story title, one per screen |
| Secondary | Lora | 18px | 600 | `--text-primary` | Step titles, section headings |
| Body | Lora | 18px | 400 | `--text-primary` | Story text, main content |
| Supporting | Roboto Flex | 14px | 600 | `--text-secondary` | Labels, instructions, callouts |
| Metadata | Roboto Flex | 12px | 500 | `--text-muted` | Timestamps, counts, hints |

### Rules
- One element per screen gets Primary weight. Everything else is Secondary or below.
- If everything is the same size and weight, the user has to read all of it to find what they want. That is a failure state.
- Use color sparingly: `--accent` for interactive elements, `--text-muted` for de-emphasized text. Never use color for decoration.
- Bold is for the one thing that matters on the screen. Not for emphasis on multiple things.
- No more than two font weights in a single visual region (one card, one header bar).
- Muted text (`--text-secondary`, `--text-muted`) turns the volume down so the focal point can be heard.

## Loading, Empty, and Error States

Every screen that fetches data or performs an action must handle all three states. These are not afterthoughts — design them deliberately.

### Skeleton Loaders
- Gray pulse shapes matching the content layout (gray bars where text will be, gray rectangles where cards will be)
- Background: `--surface-hover` (`#f2ede4`)
- Pulse animation: 1.5s ease-in-out infinite, opacity 0.5 to 1.0
- Never show a blank screen. If data takes more than 0.3s to load, show skeletons.
- Story page skeleton: gray title bar, gray paragraph lines (varying widths to look natural), gray button rectangles where audio controls go.

### Empty States
- Center the content vertically in the available space
- Icon (Lucide, 48px, `--text-muted` color) at top
- Short message in Spanish, Kyle's voice: "Aun no tienes clases asignadas. Tu profe te enviara un enlace."
- No generic "No data found" or English text
- If there is an action the user can take, show a secondary button below the message

### Error States
- Friendly message in Spanish, Kyle's voice: "Algo salio mal. Intenta de nuevo."
- No raw error codes, stack traces, or technical language
- One-line errors and pending states use the **recovery strip** instead of stacked alerts: one full-width row, 16px radius, 1px `--paper-line`. Error: `--error-bg` fill. Pending: `--accent-softer`. Nothing to do: plain `--surface`. Inside: one 14px line plus at most one inline pressable action (40px tall, weight 700, e.g. Reintentar, Pegar link). No modal, no second row of chrome. First uses: story audio load failure (Reintentar), missing class recording (Pegar link).
- Longer page-level failures keep the centered message + retry as today:
- Retry button (primary style) below the message
- If the error is permanent (e.g., story not found), show the message without a retry button

### In-flight actions
Do not replace the page with a spinner void. The tapped primary stays put (see Buttons: In-flight primary). Logged-out paid lesson walls must not render `body_text`; copy is distinct from "No encontré esa lección".

## Do's and Don'ts

### Do
- Use Lucide icons for all iconography. Consistent stroke weight and sizing.
- Use the color tokens via the semantic names (`accent`, `paper`, `surface`, `text-primary`, etc.)
- Reserve color for data, status, and interactive elements. Muted chrome looks expensive.
- Accent roles are fixed: terracotta (`accent`) is for primary actions, focus, active progress, and links. It is never a status or success color. Moss (`secondary-accent`) is for completion indicators and secondary highlights, never the primary action color. Success/error colors mark outcomes only, never learner identity, and never appear without a non-color signal (icon or text).
- Use one focal point per screen. Size, weight, and color establish hierarchy.
- Truncate long strings with ellipsis after a reasonable length. Real data is messy.
- Design empty states and loading states for every data-driven view.
- Use skeleton loaders for anything over 0.3 seconds load time.
- Keep all spacing on the 4px scale. No arbitrary values.
- Use the same verb for the same action everywhere. If it is "Eliminar" on one screen, it is "Eliminar" on every screen.
- Test every screen at 375px width before considering it done.
- Use pills (9999px) for step navigation buttons only. Rounded rectangles (16px) for everything else.
- Use Lora for story text and headlines. Use Roboto Flex for UI labels and navigation.

### Don't
- No emojis as icons. No "📖", "🎯", "✅", "🔥" in the UI. Use Lucide icons.
- No clashing gradients. No purple-to-blue backgrounds. No glow shadows.
- No saturated default AI colors (bright blue + bright purple). Use the earthy terracotta + moss palette.
- No hardcoded hex values in component code. All colors come from tokens.
- No repeated KPI cards or stat blocks on every page. Each page answers one question.
- No decorative elements where information should be. AI decorates. You inform.
- No "delete" on one screen and "remove" on another. Consistent vocabulary, always.
- No pure white (`#ffffff`) backgrounds for reading areas. Use `--paper` (`#faf6f0`).
- No dark mode. Not yet.
- No gamification (XP, streaks, badges, confetti).
- No arbitrary spacing values. Use the spacing scale.
- No mixing Tailwind utility classes and custom CSS classes for the same element. Pick one system per component.
- No em dashes in UI copy.
- No hover-dependent functionality on mobile.
- No more than two font weights in a single visual region (e.g., one card, one header bar).
- No infinite scroll. Use "load more" buttons if pagination is needed.
- No forced tutorial tours. Progressive onboarding only: one action, then reveal the next.
- No shadows on cards. Tonal layering (white on paper) + 1px borders only. Sticky elements are the only exception.
- No Material Design 3 token names. Use the semantic names defined in this file.

## Navigation Architecture

The app has two navigation modes that never overlap.

### Browsing Mode
Pages: Inicio (dashboard), Lecciones (lesson list), Herramientas (tools), Perfil (settings), Noticias (news)

- **Bottom tab bar** with 3 tabs: Inicio, Lecciones, Herramientas
- Tab bar is 56px tall, fixed at the bottom of the screen
- Tab labels use `label-md` (Roboto Flex, 14px, 600)
- Active tab: `--accent` (terracotta) text color. One 4px terracotta dot sits above the active tab and travels there in 200ms `--ease-smooth-out`. The page body fades to the paper background in that same 200ms and stays blank until the next body fades in. The header and the tab bar stay. `prefers-reduced-motion`: the dot jumps and the body cuts. Each tab scales to 0.97 while pressed, same as ActionButton.
- Inactive tabs: `--text-muted` color
- Tab icons (Lucide, 20px): Home (Inicio), BookOpen (Lecciones), Wrench or LayoutGrid (Herramientas)
- Content area has bottom padding so content never hides behind the tab bar: 72px on mobile (56px bar + 16px gap) and 88px from the desktop breakpoint up (56px bar + 16px float + 16px gap), plus the safe area

**Header (browsing mode):**
- Height: 56px, sticky, `--paper-header` background with backdrop blur
- Left: "Profe Kyle" (small, `--text-secondary`, `label-sm`)
- Right: student `?` (ghost 44px, `--text-muted`, literal ?, aria-label Preguntar al Profe) then Profile (Lucide `User`, 20px, `--text-muted`, 44x44px, `/profile`). The News icon is omitted until Noticias ships. No dead icon. Logged-out and teacher preview hide the `?`.
- These are the only header elements in browsing mode. No search bar, no title. The tab content below provides the page title.

**No sticky audio player in browsing mode.** The tab bar owns the bottom of the screen.

### Lesson Mode
Pages: story lessons, writing lessons, exams, movie talk, music, future lesson types

- **No bottom tab bar.** The lesson takes over the full screen.
- **No News or Profile icons.** The learner is in a focused task. No distractions.
- Tab bar is hidden. The sticky glass step-nav owns the bottom of the viewport. Sticky audio (if the lesson has audio) and the Movie Talk character band sit **above** that bar.

**Main header (lesson mode):**
- Sticky, `--paper-header` background with backdrop blur. Two identity lines, shared by every lesson type (`LessonHeader`).
- Line 1: lesson type left (`label-sm`, `--text-muted`, e.g. "Historia", "Escritura", "Movie Talk"). Right: **Progreso** (`/progress`) and **Inicio** (`/dashboard`) for students (`label-md`, `--text-secondary`, 44px touch). An audio course adds **Curso** (`/course/{id}`) before Progreso, for students and teachers. Teacher on a session-backed lesson: **Vista de estudiante** (becomes **Vista de profe** in preview) then **Inicio** to `/teacher`. Same header-link style, 44px touch. No Volver. No "Profe Kyle" wordmark (brand stays on browsing, login, and document titles). Logged-in audio course students also get the quiet glass `?` bar (Traducción pattern): circle only, under the sticky player. Logged-out free preview has no `?`. No Inicio / Lecciones / Herramientas tab bar on the lesson itself.
- Line 2: lesson name left (`headline-md`, Lora, truncates) and CEFR right on the same line (`label-sm`, `--text-muted`). CEFR is derived from `level`: beginner A1/A2, pre-intermediate A2/B1, intermediate B1/B2. Stories and dialogues also append ` · {n} palabras`. Other types show CEFR only.
- Do not put timers, task labels, or step dots in this identity block.

**Subheader (lesson mode):**
- Sits directly below the main header, also sticky
- Contains lesson-specific navigation:
  - **Stories and Traducción:** Progress dots (dot - line - dot). Active dot is larger. Dots are tappable (44px hit area). No "Paso N de N" text. The dots are the step chrome.
  - **Presentación:** Warmup has no dots. Inside a segment, `"Video 1 de 3"` plus 4 dots. Teacher-only pills during live class.
  - **Writing:** No subheader row. Timer lives in the body (see sticky lesson timer).
  - **Exams:** Task navigation ("Tarea 1 de 3", `label-md`). No dots. Timer lives in the body.
  - **Movie talk:** Scene markers via the step dots. Character band is body chrome, not header chrome.
  - **Music:** Same progress dots as stories.
- Each lesson type brings its own widget for this zone. The main header above and the content below stay the same.

**Sticky lesson timer:**
- Writing, exam, and Traducción free-write show the countdown in the body, top-right (`headline-md`, tabular-nums), same as Traducción already did.
- When that inline clock scrolls under the sticky header, a compact chip (`LessonTimer`) docks top-right just under the header. Paper-header background, 1px `--paper-line`, 16px radius, 44px min height. Clone only while the clock is running. Scroll back and the chip goes away. Not a full-width bottom bar (those are for the glass step-nav, audio, and the character band).

**Lesson content:**
- Recording banner (after-phase only): when the session window is closed AND `recording_youtube_url` is set, a white card (`--paper-line` border, 16px radius) sits below the lesson header/subheader and above the steps/tasks. Terracotta play icon + "Ver la grabación de la clase" + "(YouTube)" in `--text-muted`. Opens the URL in a new tab. Hidden during the live window even if a URL was pasted early.
- One step at a time for stories (story text, comprehension, personal, dictation, choral, pronunciation)
- Full activity for writing (prompt, text input, timer, submit)
- Task-based for exams (fill-in, restructuring, translation)
- Scrolls between the sticky subheader and the glass step-nav. Long text is readable through the frost.
- Max-width: 672px (`max-w-2xl`), centered

**Bottom navigation (lesson mode):**
- Fixed glass bar at the bottom of the viewport (not in the scroll). Same spot on every step.
- Full-bleed Paper frost (`rgba(250, 246, 240, 0.78)` + `backdrop-filter: blur(16px)`), 1px `--paper-line` top border, subtle top shadow. Opaque `--paper` when `prefers-reduced-transparency`. Inner row max-width 672px, centered, 16px side padding, iPhone safe-area below the pills.
- Pill-shaped buttons (9999px radius): "← El cuento" (left, secondary style) and "Comprensión →" (right, primary style). Students, mid-lesson: a 44px accent `?` between the pills (`step-nav-ask`). Last step: `?` on the right where Siguiente was; Listo stays in the middle (`step-nav-ask-done`). Teacher live: **Bloquear pasos / Abrir todas** in the middle of that row (no `?`). Presentation before/during class, conversation with no step nav, Traducción, and audio course: a quiet glass bar that is only the circle. On audio course the sticky player sits above that bar. Hidden for teacher, preview, and logged-out free preview.
- Left arrow hidden on first step. Right arrow hidden on last step.
- Last step shows completion message instead of right arrow: "Listo! Has practicado todos los ejercicios." (`label-md`, `--text-secondary`, centered)
- Body padding keeps the last paragraph clear of the bar. Sticky audio and the character band stack above it (`body:has(.step-nav)`). The bar never jumps when those appear.
- While a lesson `textarea` or text `input` is focused (writing Assignment, Movie Talk answers), the bar slides away so the keyboard is usable. Blur restores it.
- Exam has no `.step-nav`. Writing uses the same glass bar as stories (Entregar stays in the Assignment step, not in the bar). Tab bar never shares a lesson page with this bar.

**Sticky audio player (lesson mode):**
- Appears above the glass step-nav while audio is playing. On pages without `.step-nav`, it stays at the screen bottom.
- Tab bar is hidden, so no conflict with browsing chrome
- When the learner leaves via Inicio: audio stops, tab bar reappears

### Visual diagram (lesson mode)

```
┌─────────────────────────┐
│ Historia   Progreso Inicio │  Identity line 1 (sticky)
│ The Soccer Jersey  A2/B1 · 842 palabras │  Identity line 2
├─────────────────────────┤
│  •—•—●—•—•—•            │  Subheader (sticky): progress dots
├─────────────────────────┤
│                          │
│   [Step content]         │  Lesson content (scrolls under the bar)
│   One activity at a time │
│                          │
├─────────────────────────┤
│  [sticky audio player]   │  Only during audio; sits above the nav
├─────────────────────────┤
│  ← El cuento   Personal →│  Glass step-nav (fixed, viewport bottom)
└─────────────────────────┘
```

### Visual diagram (browsing mode)

```
┌─────────────────────────┐
│ Profe Kyle         👤     │  Header (sticky, 56px)
├─────────────────────────┤
│                          │
│  [Page content]          │  Dashboard / lesson list / tools
│  Greeting, progress,     │  (scrolls; 72px / 88px bottom pad)
│  assigned lessons...     │
│                          │
├─────────────────────────┤
│  Inicio  Lecciones  Herr.│  Tab bar (fixed, 56px)
└─────────────────────────┘
```

## Page Layouts

### Login (`/login`)
Email + 8-digit code. Same Paper Light chrome as browsing mode so the jump into Inicio is not a theme change. No tab bar (the student is not signed in yet).

**Section order:**
1. Sticky header (56px, `--paper-header`, backdrop blur): left "Profe Kyle" (`label-sm`, `--text-secondary`). No Profile icon.
2. Page title: "Entra con tu email" (`headline-lg`). Focal point.
3. Short copy (`body-main`, `--text-secondary`): code, no password, stay in this browser.
4. Form: email or code input (`--surface`, 16px radius, 1px `--paper-line`, focus 2px `--accent`). Primary terracotta button (48px, 16px radius): "Mándame el código" then "Entrar". After send: warm callout (`--accent-softer`) "Revisa tu email" plus ghost "Usar otro email".
5. Content `max-w-2xl`, `px-4`. No bottom tab bar.

### Inicio (Dashboard)
The learner's home base. Shows today's class, where to resume, an intro mission and/or a quiet review invite, self-paced course cards, progress, and the month's 8-class stack.

**Section order (top to bottom).** First unseen classroom visit: `WelcomeGate` replaces this column with the welcome card, centered between the header and the tab bar, until **Entendido, vamos**. Teacher preview never shows it. After that, rendered order: greeting, class-day card, Seguir la lección, intro mission card, review invite, self-paced course cards, progress card, Este mes. Items 2 and 3 below describe how resume and the class card share the top slot.
1. Greeting: "Hola, [name]" (`headline-lg`, Lora, 24px, 700, `--text-primary`). Fall back to "Hola" if the name is missing. In the normal state this is the only Primary-weight text on the page.
2. Resume row **Seguir la lección** (one label for every type with an app page). Omit when empty. No percent, no audio timestamp, no live-only Zoom rows.
   - **Class day, join window (T-10 through scheduled end):** terracotta join hero only. Do not show resume above or instead of it.
   - **Class day, before join or after clase terminada:** class card first, resume under it.
   - **Not class day:** resume under the greeting.
3. Class-day card (only when the active course has a session whose `session_date` is today on the student's phone). No empty slot on other days.
   - **Before T-10min (joinAt):** small white card: "La clase es HOY" / "Empieza en 3h 22m" (`headline-md`, tabular-nums) / "{typeLabel} · {courseName}". The countdown is to `session_start_time`, not to joinAt. Join buttons still appear at T-10.
   - **joinAt to scheduled session end:** JOIN HERO. Full-width terracotta card. Teaching overtime (Terminar clase / 4h cap) does not keep this hero. After the 90 minutes it becomes the moss "Clase terminada" card even if the lesson page is still in teaching mode. Up to two actions: **Entrar a la clase** (student session URL) when the class has an app page, and **Entrar a Zoom** (`courses.zoom_url`) when a Zoom URL is set. Either can appear alone. Live-only types (Conversación, Pronunciación) never get an app button. If Zoom is unset, do not render a Zoom button. Live-only with no Zoom URL keeps the info card: "{typeLabel} · Entra por Zoom" / "El link está en el chat de Zoom." Type label + course name below. This becomes the page's focal point (greeting stays, the hero wins by color and size).
   - **After session end, same day, no recording URL:** small moss-green card: "✓ Clase terminada · La grabación se subirá a YouTube pronto".
   - One client component ticks locally. No server polling.
3b. Intro mission card (Slice 76, `04-MISSION-CARD.md`). Under Seguir la lección, or under the join hero during the join window (Seguir is hidden then). Smaller than the class card: white surface, `--paper-line` border, 16px radius, 16px/12px padding, 16px gap above. Title = the tag's `display_name` (`headline-md`). One framing line `body-main` `--text-secondary`: "Practícalo cuando quieras." One primary **Practicar** (48px, 16px radius) to `/tools/practica`. **más tarde** is quiet text beside it (`label-sm`, `--text-muted`, no border or fill, 44px hit area): it hides the card until the next midnight on the student's phone. No unfinished intro, or snoozed, or teacher preview: nothing renders (no empty-state card). Finishing the intro sitting hides it. No label, streak, count, or percent on the card.
3c. Review invite. Same card tokens as the intro mission, under it. Title **Repaso** (`headline-md`). One line "Hay ejercicios esperando." One **Practicar** to `/tools/practica?repaso=1`. No **más tarde**. Omit when today's review pile is empty or in teacher preview.
3d. Self-paced course cards (Slice 87, list in Slice 98). One card per owned published course, under the review invite and before the month progress card. White surface, `--paper-line` border, 24px radius, 16px padding. The course name (`label-md`) links to `/course/{id}`. The meter is `{completed}/{ready} lecciones`, counting lessons that exist. The 4px `--accent` bar fills against that ready count. **Continuar** (48px, accent) opens `/lesson/{slug}` for the next lesson that is not `completed`. When those ready lessons are done and the planned total is still larger (Iplo plans 23), the button is **Ver lecciones** and opens the course page. **Completaste el curso.** appears only when the planned lessons exist and every one is completed. The card itself is not the lesson list. A student with these cards and no group does not see "Aún no estás en un grupo."
4. Progress card: white surface, `--paper-line` border, 24px radius, 16px padding. Course display name (`label-md`), "Clases completadas: {n} de {total}" (`label-md`, `--text-secondary`), 4px progress bar (`--accent` fill, `--paper-line` track). Entire card links to `/progress`. `{total}` includes placeholders and live-only rows. Live-only types count toward `{n}` when the teacher marked that student present. No upsell card for classroom students. Classroom Inicio shows the **current calendar month** at the student's Zoom level, not a prior month (a newly enrolled empty month still wins over last month's sessions). Older months on Lecciones are newest first; sessions inside those older months are newest first. Consumer "last opened course" is not stored yet.
5. "Este mes" section heading (`headline-md`, Lora, 18px, 600). 24px gap above, 16px gap below. The course is a monthly 8-session arc, not a week.
6. Assigned lesson list: each item is a row card (white surface, `--paper-line` border, 16px radius, 12px padding). Row contains:
   - Lesson type icon (Lucide, 20px): BookOpen (story, dialogue, movie talk), PenLine (writing), FileText (exam), Languages (video_summary), MonitorPlay (presentation), MessagesSquare (conversation), Mic (pronunciation), Music (song), CalendarDays (flex)
   - Lesson name (16px, Lora, 600, `--text-primary`). Placeholders and live-only rows use the type label as the title.
   - Status line (12px, one line, ellipsis). Lifecycle:
     - placeholder (content FK null): 🔒 Lock, "Próximamente · {date}", not tappable, no chevron
     - upcoming: ○ hollow dot `--text-secondary`, "Sin empezar · {date}", chevron, tappable
     - live: ● filled `--accent` with a subtle pulse (`prefers-reduced-motion` respected), "EN VIVO · entra ahora", chevron
     - after-pending (window closed, no recording URL): ✓ `--success`, "Completada · {date}", plus muted "La grabación llega pronto"
     - after-recorded: ✓ `--success`, "Grabación disponible", chevron
   - Live-only overrides (never 🔒, never a lesson href, no chevron, no nested recording link): upcoming "{typeLabel} · En vivo por Zoom · {date}"; live "EN VIVO · por Zoom"; after with a recording URL "Grabación disponible"; after without one "Clase terminada · {date}". The card body stays inert. The YouTube URL still shows on lesson pages that have a recording banner.
   - Right side: ChevronRight (`--text-muted`) only if the row is navigational
   - Rows separated by 8px gap. Every row reserves one muted status line under the main status (16px, `label-sm` line height), even when that line is empty, so "La grabación llega pronto" does not make one card taller than the rest.
7. Bottom padding: 72px + safe area on mobile, 88px + safe area on desktop (tab bar clearance).

Práctica reciente (Dictado / Palabras / Pronunciación counts) is not on Inicio (Slice 76, brief decision 4). It lives on `/progress` only, as an unordered list with bold labels, counts not dictation percents.

Empty: enrolled with zero sessions: BookOpen 48px `--text-muted` + "Tu profe todavía no ha publicado las clases de este mes." No-course and no self-paced card: same icon + "Aún no estás en un grupo. Tu profe te enviará un enlace."

### Lecciones (Lesson List)
All assigned lessons, filterable by type.

**Section order:**
1. Page title: "Lecciones" (`headline-lg`, 24px, 700). Focal point.
2. Filter chips (pill-shaped, 8px gap, `label-sm`, wrap). **Todos**, then one chip per session type that is actually in this student's list, in class order: Historias, Pronunciación, Presentación, Traducción, Movie Talk, Por elegir, Conversación, Diálogo, Música, Escritura, Exámenes. A pre-intermediate month with no presentation lesson has no Presentación chip. Active chip: `--accent` background, white text. Inactive: transparent, `--paper-line` border, `--text-secondary` text. No "En vivo" chip. Live-only rows still appear under Todos. The Pronunciación chip does not list that Zoom row: it lists the story cards, and each one opens the lesson on the first practice step (Dictado, or Pronunciación when the story has no dictado). A month with a pronunciation class and no story keeps the inert row.
3. Lesson list: same row card structure as the dashboard assigned lessons, showing all sessions (current course first, then older courses). Group heading per course month ("AGOSTO · NIÑERA", `label-sm` uppercase `--text-muted`) only when the student has more than one course. Use "Cargar más" after 12 rows. No infinite scroll.
4. Empty state: if no lessons assigned, show Lucide `BookOpen` icon (48px, `--text-muted`), message "Aun no tienes clases asignadas. Tu profe te enviara un enlace." (`body-main`, `--text-secondary`), centered.
5. Bottom padding: 72px + safe area on mobile, 88px + safe area on desktop.

### Herramientas (Tools)
Supplementary learning tools. `/tools` is public. Logged-out visitors see the tab bar with Herramientas active and a quiet header link **Entra** to `/login`. Logged-in students see **Perfil**. Teachers still redirect to `/teacher`. Inicio and Lecciones stay behind login. The free-story home stays the logged-out homepage and does not grow a tab bar.

**Section order:**
1. Page title: "Herramientas" (`headline-lg`, 24px, 700). Focal point.
2. Drill Lab entry card (Slice 76), 24px gap above: same shape as the Inicio progress card (white, `--paper-line` border, 24px radius, 16px padding, ChevronRight). Logged-in: whole card links to `/tools/practica`. Lines: **Laboratorio de práctica** (`headline-md`), then the intro `display_name`, or "Hay ejercicios de repaso.", or "Todavía no hay nada que practicar." (`label-md`, `--text-secondary`), then **Tarjetas dominadas: N · Aprendiendo: M** (`label-md`, `--text-secondary`; N = graduated drills + graduated flashcards, M = flashcards still learning, zeros shown). When both are zero the count line is replaced by the invitation "Todavía no tienes tarjetas. En una lección, toca + en una palabra que no sepas. Si aparece un error en tus respuestas, la tarjeta llega sola." and "Todavía no hay nada que practicar." is dropped so the card does not say nothing twice. Logged-out: the card links to `/login?next=/tools/practica` and the second line is "Entra para ver tus tarjetas." The card is always there. Counts only: no percent, no "N of M", no streak.
3. Guía de sonidos card, 16px below the lab card, same sheet shape, links to `/sounds`. Lines: **Guía de sonidos** (`headline-md`), "Los sonidos del inglés americano." (`label-md`, `--text-secondary`).
4. Bottom padding: 72px + safe area on mobile, 88px + safe area on desktop.

### Guía de sonidos (`/sounds`)
Public chart. Same browsing shell, Herramientas active, max-width 672px. Page title **Guía de sonidos** shares one row with **Comparar con español** (`label-sm`, muted off, accent on) and a switch (`role="switch"`, 44px hit, track 44×24, knob 20px inset 2px: left when off, right when on, track `--accent` on / `--paper-line` off, white knob, pill radius). The row has no border and no shadow while it is on screen. Once it scrolls under the browsing header, the same title and switch dock as a capsule (pill radius, `--paper-header`, 1px `--paper-line`, sticky shadow) centered in the column. Default off. `localStorage` key `sounds-spanish-lens`. The label may wrap inside its cluster; the title stays one line. When on, three small `label-sm` chips stay on one row under the title, 8px apart, and scroll away. They hug their words on a wide screen (8px radius, 8px horizontal padding, 4px vertical) and shrink together as the screen narrows. The words wrap inside a chip only when that chip can no longer hold them on one line. Styles copy the cards: dark fill with light type for "Relleno oscuro: igual", white fill with a terracotta border for "Borde terracota: parecido", white fill with a dashed muted border for "Borde punteado: solo en inglés". No illustrations, no hover halo.

Consonants first, then vowels. Each consonant group is `headline-md` plus Kyle's one-line definition in `label-md` `--text-secondary`. A short Spanish intro sits above the consonant groups. The monophthong intro sits under **Monóftongos**. The diphthong intro sits under **Diptongos**.

Consonant and vowel cards share one size: 3 columns, 8px gap, fixed 144px height, 16px radius, white surface, 1px `--paper-line`. The face is the IPA (`.ipa-text`), the catalog informal name clamped to two lines, and a one-line status slot that always stays (the keyword, then "Más lento" for 1200ms after a tap, or "Sin audio"). A tap on the face plays that keyword. A second tap within 1200ms replays the same file at playback rate 0.75. A 44px Info button in the top-left opens a bottom sheet (relation line, note, optional Truco, link Escuchar y practicar). A 44px video button in the top-right opens the existing sound-video modal and does not play the chart audio. The two hit zones stay 44px and opposite corners. When Comparar is on, igual cards invert: fill `--text-primary`, type and icons `--surface` / `--paper`, so the match is luminance, not hue. Parecido keeps a solid terracotta `--accent` border on the white card. Unico keeps a dashed `--text-muted` border. The Info icon has no badge. A sound with no Spanish note has no Info button and keeps the plain `--paper-line` border. The modal adds **Ver la explicación**, linking to `/sounds/[id]`. A sound with no Bunny id still shows the button and the existing placeholder. Press scales the cell to 0.97 (see Motion). `touch-action: manipulation`.

Vowels also sit on two stacked diagrams, each the full column width. Both use the same mouth trapezoid: wide at the top (high vowels), narrow at the bottom (low), a vertical back wall, and two horizontal lines plus a center diagonal for the high/mid/low and front/back regions. `public/sounds/vowel-trapezoid.svg` is IPA chips only, at least 44px. When Comparar is on, `public/sounds/vowel-trapezoid-es.svg` adds smaller Spanish `a e i o u` markers (`--accent-soft` fill, `--accent` stroke) beside the English chips. The face stays 14px radius; a transparent 22px-radius pad keeps the hit at 44px. A tap plays a Mexican Spanish example word (`sí`, `tú`, `mesa`, `casa`, `no`) from `public/audio/sounds/es/`. A second tap within 1200ms plays that clip at 0.75. The reserved caption under the diagram shows the Spanish word (`lang="es"`). The diphthong chart stays `public/sounds/diphthong-trapezoid.svg` either way: the same outline with five movement arrows and an IPA chip on each arrow. No Spanish diphthong ghosts. Under Monóftongos, while Comparar is on, a two-line `label-sm` key uses a 16px circle (the text line height, not the chart chip): white circle, "Vocales del inglés."; peach circle, "Vocales del español. Ahí está tu lengua hoy." Informal English names fill that caption after an English chip tap. Tapping an English chip or arrow plays the same keyword as its card. R-colored vowels and juː stay off both diagrams and live in the titled card groups (débiles, cortas, largas, diptongos). Replacing either SVG later keeps the group ids (`vowel-i`, `diphthong-ay`, and the rest).

`/sounds/[id]` is the written lesson, opened from the modal. IPA, informal name, then the shared Bunny frame with autoplay off (the tooltip modal still autoplays). A joined guide target shows Por qué, Cómo hacerlo, Practica, and "En español dices…". A sound with no guide join shows the catalog description. When a Spanish note exists, a quieter **En español** block (relation line, note, optional Truco) sits above that lesson text. Example words on this page can be tapped. The chart card itself only plays the keyword.

### Laboratorio de práctica (`/tools/practica`)
Drill-down under Herramientas, still in browsing mode (tab bar stays, Herramientas active). Blinkist / Apple Books quiet-page register.

1. BackLink "Herramientas" (same as Perfil / Progreso), then page title "Laboratorio de práctica" (`headline-lg`).
2. One item at a time. Intro sitting: teach (once) plus up to 5 unseen exercises for that tag, no flashcards. Review sitting: up to 5 due flashcards first (oldest due first), then mixed due and leftover unseen drills, cap 5 per category, no padding. A student with no classroom level gets a review sitting of due captured cards only. Above the item: `label-sm` `--text-muted` line with the intro `display_name`, or "práctica de repaso" for a review sitting. Never "examen", never a position counter.
3. Teach card (first visit of a mission only): structured hook, `lang="es"` on Kyle's prose. **Lead** in `story-body` Lora with inline `**strong**` / `*em*`. **Examples** (em-dash italic groups from the authored hook): each group on its own line(s), italic `story-body` `lang="en"`, 16px indent (`pl-4`), 1px `--paper-line` left rule, 12px between groups, 24px above the list. **Closing** aside (if present): `body-main` `--text-muted`, 24px above. Primary **Siguiente** (48px, min 192px, pressable per motion.pressable), centered. Word bank not shown. No literal asterisks in the rendered card.
4. Cloze: sentence in `story-body` `lang="en"`. The blank is the answer field itself (`.cloze-blank`, front matter `cloze_blank`): no label, no field under the sentence. Idle it's a `--surface-hover` tint on a 2px `--text-muted` rule so it reads as "write here"; focus turns it `--accent-soft` with an `--accent` rule and caret. Tapping anywhere in the sentence focuses it. Screen readers get "La palabra que falta" (plus "En español: {hint}" on captured cards). A captured card shows its Spanish as the placeholder (Lora 16px, `--text-muted`) so the blank names what to recall; error-tag cards start empty. A split expression adds "Incluye: {object}" under the sentence (`label-md`, `--text-secondary`, object in English, `--text-primary` medium), 12px below. Translation: Spanish prompt in `story-body` `lang="es"` plus the labeled "En inglés" input (shared input style). Primary **Comprobar** is centered (48px, min 192px, pressable per motion.pressable). MCQ options appear only on a brand-new item's first round, below the sentence: full-width stacked rows, 16px radius, 44px, `--paper-line` border (selected: `--accent` border, `--accent-softer` fill). Tapping a row selects it and shows it in the blank. It does not submit. Flashcards are always the typed cloze, never MCQ.
5. Feedback: one centered line in a reserved 24px slot, then centered **Siguiente** (pressable per motion.pressable). The blank takes the outcome too (correct: `--success-bg` + `--success` rule; miss: `--error-bg` + `--error` rule, struck). Enter after feedback goes to the next item. Correct: Check icon + "Esa sí." (`--success`). Item graduated: Check icon + "Ya la dominas." Miss: "Era: {answer}." (`--text-secondary`, never red). No retry loop, no toast, no confetti, no sound.
6. End of deck: "Eso es todo por hoy." + "Tarjetas dominadas: N · Aprendiendo: M" + centered secondary **Volver a Herramientas**. Nothing due: "Hoy no hay más." with the same count and link. Nothing to practice: "Todavía no hay nada que practicar." plus the count line. Both counts zero: the day-one invitation alone (same copy as the Herramientas card).

### Perfil (Profile/Settings)
Account management. Accessed via profile icon in header, not a tab. Drill-down page.

**Section order:**
1. Page title: "Perfil" (`headline-lg`, 24px, 700). Focal point.
2. Account info card: white surface, `--paper-line` border, 24px radius, 16px padding. Shows:
   - Display name (18px, Lora, 600). Students can edit it (invite nicknames are sometimes a weird internet handle). Saving updates every enrollment row for that student plus auth `user_metadata`.
   - Email (14px, Roboto Flex, `--text-secondary`)
   - Subscription status: "Activa" (`--success`) or "Expirada" (`--error`) with colored dot
3. Logout button: secondary style (outlined), full width, 16px radius. Lucide `LogOut` icon + "Cerrar sesion" label.
4. No stats here. Stats live on the dashboard.
5. Bottom padding: 72px + safe area on mobile, 88px + safe area on desktop.

### Noticias (News)
Blog/updates. Accessed via news icon in header, not a tab. Drill-down page.

**Section order:**
1. Page title: "Noticias" (`headline-lg`, 24px, 700). Focal point.
2. Article list: each article is a card (white surface, `--paper-line` border, 16px radius, 16px padding). Card contains:
   - Date (12px, Roboto Flex, `--text-muted`)
   - Title (18px, Lora, 600, `--text-primary`)
   - Excerpt (14px, Roboto Flex, `--text-secondary`, 2-line max with ellipsis)
   - Tap to read full article
3. Empty state if no articles: Lucide `Newspaper` icon, "No hay noticias todavía." (`--text-secondary`).
4. Bottom padding: 72px + safe area on mobile, 88px + safe area on desktop.

### Story Lesson Page (detailed)
The step-based flow for story lessons. This is the most complex page layout.

**Header zone (sticky identity + subheader):**
- Main header: lesson type "Historia", lesson name "The Soccer Jersey", CEFR + word count, Progreso / Inicio (teacher: Inicio only)
- Subheader: progress dots (6 dots for 6 steps: El cuento, Comprension, Personal, Dictado, Coral, Pronunciacion)

**Content zone (scrolls, one step at a time):**

On a classroom student's first visit (`profiles.welcome_seen_at` null), `kind=story` only: the welcome card replaces the article and sits centered under the header. Teachers and preview skip it.

Step 1 - El cuento (Story):
- The lesson header already shows the story title. On `kind=story`, the content column opens with the step heading **Lee la historia** (`headline-md`), one instruction line (`label-md`), and a **Cómo** sheet for the rest, then the dismissable why callout from `LESSON_COPY.story`. On `kind=dialogue`, the same block uses `DIALOGUE_READ_COPY` (heading **El diálogo**, dismiss key `dialogue`).
- One play control, labeled "Escuchar". Skip, speed, and seek appear on the sticky bar only after play starts.
- Story text (Lora, 18px, line-height 32px, `--text-primary`). A `[[letter]]` block renders as `.story-letter`: italic Palatino stack, 18px, line-height 36px, 20px left padding, 1px `--paper-line` rule. The first line is flush. Later lines use a 24px text-indent. Text color is inherited. Markers `**bold**`, `*italic*`, and `__underline__` are stripped before the word match and drawn as `.word-bold`, `.word-italic`, and `.word-underline`. Every interactive word has a resting dotted underline (`--paper-line`) so the tap stays obvious after the first visit. Until the first tap, the first four words also pulse a soft `--accent-soft` wash. `prefers-reduced-motion`: no pulse. The dotted underline stays. While audio plays, highlight the **current sentence** (dialogue: that `Name:` line) with a quiet mix of `--accent-soft` on `--paper`. The page does not scroll to follow the narrator. Not per-word yellow karaoke. Songs keep Truquitos karaoke. Teaching-note yellow stays on notes only. `prefers-reduced-motion`: static sentence mark, no chasing animation. A finger or mouse selection in that text uses the same quiet wash (`--accent-soft` at 55% on `--paper`, `--text-primary`), including the spaces between word spans (`.word-gap`). Word spans pad vertically only, so the wash does not break into per-word boxes. Each word is a keyboard control (`role="button"`).
- Sentence reference numbers (`kind = "story"` only): every 5th sentence (5, 10, 15…) gets a muted 1-based digit as the first child of `.sentence-unit` (`label-sm`, `--text-muted`, `tabular-nums`, 4px after the number). Inline in the sentence, not a gutter. `pointer-events: none`, `aria-hidden`. Digits only: no brackets, no circle, no accent. Same sentence, same number at 375px and desktop. Song bios, dialogue, Movie Talk, and songs do not show them.
- Teacher No entendí count: a 16px terracotta circle with the request count, inline after the word with a 4px gap. It takes its own space so it never paints on a letter. The tap target stays 44px, under the word, so a tap on the letter still opens the word. The word and the circle stay on one line.
- Tap a word: short word help sheet (see Word help sheet). A multi-word expression opens as one phrase. A looked-up word keeps a 2px solid `--text-secondary` underline. The dotted underline on the other words stays. Teacher drag-selection keeps that sheet closed and shows Negrita, Subrayar, and Nota above the selection. The menu stays until a pointer down outside it.
- `/lesson/[slug]` with no `?session=`: render the reader if `stories.is_free`, logged out or signed in. A class login does not turn a free lesson into "todavía no tienes". Else a Kyle-voice wall, **do not** render `body_text`. Distinct from "No encontré esa lección". Session links stay login-first. Writing, exam, presentation, conversation: no logged-out preview. Video summary stays class-only. Free preview while logged out: no persist lookups or answers; a short line that class is the Zoom/session link. Contenido toggle: "Vista previa sin cuenta" writes `is_free` (default off).
- "The End" (italic, centered, `--text-muted`)
- Bottom nav: right pill only ("Comprensión →")

Step 2 - Comprension (Comprehension):
- "Ver el texto" button (ghost, BookOpen icon + "El cuento" label) — opens bottom sheet
- Step heading **Contesta las preguntas** plus the instruction list, then the why callout (`LESSON_COPY.comprehension`). If answers are still gated, one extra line: "El Profe Kyle te dice cuándo puedes verificar."
- Question cards: white surface, `--paper-line` border, 16px radius, 16px padding. Each card: question (16px, Lora, 600), textarea (white, `--paper-line` border, 16px radius), "Ver respuesta" button (primary, 16px radius). Revealed answers show in `--surface-hover` background box.
- Bottom nav: left pill ("← El cuento"), right pill ("Personal →")

Step 3 - Personal (Personal Questions):
- "Ver el texto" button
- Step heading **Conecta la historia contigo** plus the instruction list. Why callout (`LESSON_COPY.personal`) in review/write only, never classroom-live. Live still shows "Discutir en clase".
- Question cards with textarea + "Comprobar" button. AI feedback shows inline (green additions, red strikethrough, amber moved words, underline-only at the destination). Legend chips use the same highlight marks as the words.
- Bottom nav: left pill ("← Comprensión"), right pill ("Dictado →")

Step 4 - Dictado (Dictation):
- "Ver el texto" button
- Step heading **Entrena tu oído** plus the instruction list, then the why callout (`LESSON_COPY.dictation`).
- Play button (64px circle, `--accent`, white Play icon, centered)
- "Escucha y escribe lo que oyes" (`label-md`, `--text-secondary`, centered)
- Textarea (full width, 4 rows)
- "Comprobar" button (primary, centered)
- Result state: learner text (errors in red strikethrough, missing in green), correct text, Spanish explanation, IPA transcription (monospace, tappable sounds)
- Bottom nav: left pill ("← Personal"), right pill ("Coral →")

Step 5 - Coral (Choral Practice):
- "Ver el texto" button
- Step heading **Repite en voz alta** plus the instruction list, then the why callout (`LESSON_COPY.choral`)
- Play button for choral audio
- Round counter: "Repeticiones: 0/10" (`headline-md`, tabular-nums)
- Round indicator: 5 dots filling as rounds complete
- "¡Práctica completa!" message after 5 rounds (`--success` color)
- Bottom nav: left pill ("← Dictado"), right pill ("Pronunciación →")

Step 6 - Pronunciación (Pronunciation Assessment):
- "Ver el texto" button
- Step heading **Grábate y escúchate** plus the instruction list, then the why callout (`LESSON_COPY.pronunciation`)
- Reference sentence in a card (white, `--paper-line` border)
- Microphone button (64px circle, `--accent`, white Mic icon)
- "Toca para grabar" (`label-md`, `--text-secondary`)
- "Evaluar" button (primary)
- Result: word-by-word breakdown with colored dots (green/yellow/red), IPA (tappable), coaching notes
- Overall feedback callout (`--accent-softer` background)
- Bottom nav: left pill only ("← Coral"). Completion message: "Listo! Has practicado todos los ejercicios." (centered, `--text-secondary`)

**Steps hidden in classroom-live mode:**
- Dictado, Coral, and Pronunciación steps are hidden during the 90-minute live class window
- Progress dots show only: El cuento, Comprension, Personal (3 dots instead of 6)
- In classroom-review and open mode: all 6 steps shown

### Writing Lesson Page (detailed)
Teacher-paced steps (same bottom pills as music). Skip Ejemplo when it would be empty.

**Header zone:**
- Main header: lesson type "Escritura", prompt title, CEFR, Progreso / Inicio (teacher: Inicio only)
- Progress dots under the header (Preguntas, Ejemplo, Tarea, Tu texto, then Vocabulario de la clase when that step is visible)
- No timer in the header. Countdown sits top-right in the body on every step while the sprint is running. When it scrolls away, a compact chip docks under the header.

**Content zone:**
- Each step opens with an English title (`headline-lg`): Questions, Example, Assignment, Your Text.
- Questions: prompt question (18px, Lora, 600, `--text-primary`) in a white card
- Example: intermediate shows Estructura, then Rúbrica TOEFL/IELTS, then the sample paragraph (each block only if filled). Pre-intermediate shows the example paragraph only.
- Assignment: pre-intermediate "Cómo escribir" instructions, prompt card, text input (full width, white, `--paper-line` border, 16px radius, min-height 300px), live word count, WPM for pre-intermediate, Entregar while the sprint is running (and after zero if they already have text)
- Your Text: plain submitted draft, then the color correction view underneath when Kyle has saved it. Empty: "Todavía no hay entrega."
- Vocabulario de la clase: last step when visible. Same checklist as other lessons. Teacher pacing does not save this step as the class step.
- Both levels lock at zero during live class (pre-intermediate auto-submits). After class, empty students get Empezar and their own 10/20-min countdown.
- Bottom nav: shared glass bar at the viewport bottom. Atrás / Siguiente pills (Spanish labels). Teacher live: Bloquear pasos / Abrir todas in the middle. Iniciar stays on the teacher session page and snaps phones to Assignment. The bar hides while the writing box is focused.

### Exam Lesson Page (detailed)
Same Lesson mode shell as writing / music. Discussion groups of 2-3, each student writes their own exam.

**Header zone:**
- Main header: lesson type "Examen", exam name, CEFR, Progreso / Inicio (teacher: Inicio only)
- Subheader: progress dots (Parte 1, Parte 2, Parte 3, Puntaje). No "Tarea N de 3" text. Puntaje stays locked until the score is published (or after class for attendees / after three Entregar for absentees).
- Countdown sits in the body and docks under the header. It does not run until Iniciar. Live class counts down to review time. Makeup counts 45 minutes. On the teacher session page, +5 min, -5 min, Reiniciar, and Parar stay up only while that clock is still running. At 0:00 they go away (the line reads "Tiempo terminado."). After the class ends, the clock block reads "La clase ya terminó."

**Bottom navigation:**
- Same Atrás / Siguiente pills as other lessons. Teacher live: Abrir todas / Bloquear pasos in the middle. Work period starts unlocked so students can jump between parts. Review may lock and snap. Do not hide the bar on exam input focus.

**Content zone:**
- Each task: English title (`headline-lg`) then instructions (`label-md`, `--text-secondary`).
- Task 1: Fill in the translation. Collapsible vocabulary list. Toggle is a 44px text control (`Ocultar lista` / `Ver lista de vocabulario`). The list stays mounted and opens or closes as a disclosure: 200ms `--ease-smooth-out` via `grid-template-rows`, body fade and 8px rise in 180ms. 12px between the toggle and the card. 32px before the story. Reduced motion jumps. Words the student has already typed (including regular -s / -ed / -ing) get a moss check and strikethrough. Tap a leftover word to mark irregulars the same way. Story in `text-story-body`. Music-style underlines (`.lyric-blank`, no terracotta numbers). Empty blank shows the Spanish. After check: same marks as music.
- Task 2: Order (letters A, B, C label scrambled sentences; numbers 1..N in the blank) or Correct (correct/incorrect + edit). Intermediate Order: if stored positions are already 1,2,3… (bare paste in correct order), shuffle display with a stable seed from the prompt id so every phone sees the same scramble. Numbered paste (`3 | Last`) keeps stored order. Teacher live sees the same list as students. TeacherPeek is still letter → correct number.
- Task 3: Translate. Textareas per Spanish sentence.
- Teacher live: blank fields stored on `exam_class_answers`. One row: Lucide Plus (no box) left of the field, 44px check on the right. Extra variants stack under the field. Collapsible catalog peek. Mostrar puntaje when every item is already checked.
- Puntaje: `Tu puntaje`, fraction and whole percent. Spanish around the numbers. No letter grade, no CEFR. Items with no catalog or live accepted answers are left out of the fraction.

**After class:**
- Attended: keys when answers exist (teacher accepted, then catalog). No green/red if the catalog still has no English.
- Absentee: 45-minute timer, Entregar per task then keys for that task.

### Video Summary Lesson Page (detailed)
Classroom only. `Story.kind = "video_summary"`. Session type is `video_summary` (uses `story_id`). Three steps with the same progress dots as stories.

**Header zone:**
- Main header: lesson type "Traducción", lesson name, CEFR, Progreso / Inicio (teacher: Inicio only)
- Subheader: progress dots (3 dots, same widget as stories). No "Paso N de 3" text. Stories do not show that label; the dots are the global step chrome.

**Content zone:**
- Step 1 El Video: 16:9 `ClassroomYoutubePlayer` (rounded 16px, paper-line border). Before class starts, students may watch with normal controls. During `classroom-live`: teacher has YouTube controls; student video follows muted (play, pause, skip). Overlay "Toca el video para oír" until the first tap, then audio unmutes. After the first tap the overlay stays invisible and blocks student taps. Students get a 48px Lucide `Maximize2` control (bottom right) for fullscreen; they still cannot pause or scrub. After the 90-min window (`classroom-review`): normal YouTube controls, no overlay. Embed stays above `StepInstructions` from `VIDEO_SUMMARY_COPY.video` (teacher and students), then a first-time `MicroExplanation` (`vs-video`) for students. Primary "Empezar resumen" only after class starts. Before class, students cannot open step 2 or step 3.
- Step 2 Tu Resumen: `StepInstructions` from `VIDEO_SUMMARY_COPY.write`, then a first-time `MicroExplanation` (`vs-resumen`) for students, then the 5-minute timer. Teacher starts it from the lesson (step 2) or the session page: "Iniciar tarea de escribir". Large textarea (min-height 300px). Entregar stays disabled until the timer hits zero. Auto-submit at zero. Then "Entregado. Sigue a Traducción." After the timer hits zero, teacher sees "Ver resúmenes de estudiantes."
- Step 3 Traducción: `StepInstructions` from `VIDEO_SUMMARY_COPY.translate` (live: collaborative oral bullet; review: write-and-compare), then a first-time `MicroExplanation` (`vs-traduccion`) for students, then the activity. Opens for students when the writing timer hits zero. No teacher Continuar / Empezar traducción button. Spanish paragraphs as Lora `story-body` (no word tooltips). English as Roboto Flex `story-english` (same size, sans). Teacher textarea uses `story-english` with terracotta 2px border, including before class for prep. Listo (moss `--success`) stays while teaching mode is on, including after the scheduled 90 minutes. Students see live English via Realtime. If a paragraph has no English yet, show nothing. Never show "El profe está traduciendo..." Teacher-only collapsible English original during class. After Terminar clase, students also get "Ver inglés original" plus the live class translation.
- Teaching notes: yellow highlight (`teaching-note-mark`, same yellow as karaoke). The mark stays inline and does not expand the line. Tap opens a small lightbox (`teaching-note-modal`, fixed to the viewport, 24px radius, dimmed backdrop) with the note. Opening or closing it puts the scroll position back. Teacher selects text during live class and gets the same fixed menu as story flags, with one action: Nota. That opens the type and the note field on the menu. The page does not move. Pointer down outside, Escape, or a key meant for the lesson (including Delete) dismisses it. Teacher lightbox includes Borrar. Notes belong to this class session only and to one side (Spanish or English). Teacher English notes show as yellow word chips under the box, not a second copy of the paragraph. Teacher taps Terminar clase at the bottom of Traducción (and the last step of other lesson types) to turn on review mode.

Keep the YouTube player in review mode (solo controls). Students never see other students' free writes.

### Music Lesson Page (detailed)
Same Lesson mode shell as stories. `Story.kind = "song"`. Session type is `song`. Five steps (hide a step when its data is null; La letra always present): El artista → Primera escucha → Completa la canción → La letra → Truquitos y karaoke. No **Ver el texto**. No "The End". Primera escucha is the music video (first listen with no lyrics on screen).

**Header zone:**
- Main header: lesson type "Música", song name, CEFR, Progreso / Inicio (teacher: Inicio only)
- Same progress dots as other lessons. Teacher live: dots are local peek and do not write the session.

**Bottom navigation:**
- Same Atrás / Siguiente pills as other lessons. Teacher live: those pills write `lesson_step_current` and snap student phones (presentation pattern). Students may walk back. Forward past the teacher stays disabled while locked.
- Teacher live: **Abrir todas** / **Bloquear pasos** in the middle of that row (ghost, not a pill).

**Content zone:**
- Each present step opens with `StepInstructions` from `MUSIC_COPY` (`headline-md` title from the step label), then a first-time `whyShort` card for students (`dismissKey` `music-{stepId}`, shared across songs). Teachers skip the cards. Same copy in live and review. Conditional steps (no bio / no YouTube / no blanks) simply do not render that copy.
- El artista: bio paragraphs with the same Spanish/IPA word tooltips as lyrics when `words.source = 'bio'` exists; plain paragraphs otherwise.
- Primera escucha: 16:9 `ClassroomYoutubePlayer` (rounded 16px, paper-line border). Same live lock / review solo rules as Traducción. The old "Escucha sin leer la letra…" line is gone.
- Completa la canción: compact player under the title and instructions, then lyrics. Lyric block is centered; lines are `text-align: left`. Lyrics use `text-story-body` (Lora 18px / 32px). Blanks are underlines in the line (same size as the lyrics, caret on focus), not tall input boxes. Empty blanks are 3 characters wide and grow with the typed word. A multi-word answer (`pull up`) is one numbered blank with one underline per word; typed parts join as one answer. After Entregar, each underline hugs that word. Each blank is numbered in a 20px terracotta (`--accent`) circle with white centered `label-sm` text. Wrong answers: student words, then the correct phrase in moss `label-sm`, then the X. Live class: Entregar only, no marks; teacher typing in a blank replaces that blank on student phones (student submissions stay saved). Review and self-study: one Entregar tap shows marks immediately. Sheet ¿Qué hago? is the three blanks bullets; no live/review line variants.
- La letra: lyric cluster centered on the page; lines share a left edge (`text-align: left`, stanza gaps). Word tooltips via `InteractiveStory`. Meaning block "Qué significa la canción" when `song_meaning` is set.
- Truquitos y karaoke: same lyric cluster (lines left-aligned, stanza gaps). Line-swap toggle (starts off). Karaoke highlight from `line_timestamps` vs embed playhead; the highlight bar moves to the next line in 200ms on transform and opacity (height snaps; native CSS, no extra library; `prefers-reduced-motion` jumps). The page does not scroll on every line. When the highlight would tuck under the sticky player (or the header), lyrics recenter so that line sits in the middle of the visible well. After first play, the story sticky transport (play/pause, ±10s, speed, seek) controls the YouTube embed so pause stays on screen. Live students do not get the sticky bar (teacher lock). Review/consumer: one rewind button to the left of the current highlighted line; tapping any timestamped lyric line jumps to that line's start and plays. Sheet ¿Qué hago? covers the line-swap button and the two muted-mic karaoke rounds.

### Dialogue Lesson Page (detailed)
Same as the story lesson page. Lesson type label "Diálogo". First step "El diálogo". Speaker names (`Name:`) render in terracotta `label-md` before the line. Same tooltips and practice steps. The read step uses `DIALOGUE_READ_COPY` (`readStepCopy("dialogue")`): one-liner, **Cómo** sheet, and a first-time why card (`dismissKey` `dialogue`). Comprensión, Personal, Dictado, Coral, and Pronunciación keep the story copy.

Speaker turns are one line each. They stack with a 4px gap and a 28px line height (still Lora 18px). Story paragraphs stay 16px apart at 32px line height. Spoken text shares one left edge sized to the longest speaker name. The speaker name sits on the first spoken line, even when the turn wraps. When a turn wraps, the next line lines up with that spoken edge, not with the speaker name. A following source line with no speaker prefix stays in that spoken column.

### Movie Talk Lesson Page (detailed)
Same as the story lesson page. Lesson type label "Movie Talk". CEFR from `level` (no word count). Steps: optional Warm-up, Sinopsis, then each scene's Video and Diálogo, then Fin. `***` lines in the body are scene breaks (muted "Escena N" divider). Role reading uses the dialogue name styling when lines are `Name:`. Scene dialogue uses the same tight speaker stack as Diálogo (4px between lines, 28px line height, shared spoken-text column, wrap hangs under the spoken words). Character highlight: row wash 2px 8px, name chip hugs the name (20px line, 4px into the first spoken line) so the wash shows around it. The character band left-aligns when names overflow, fades the overflowing edge, and shows a 44px circular chevron on that side. A tap scrolls about 70% of the well in 200ms `--ease-smooth-out`. A short cast stays centered with no chrome.

Warm-up, Sinopsis, Video, and Diálogo open with `StepInstructions` from `MOVIE_TALK_COPY` (`headline-md` title from the step label, so a second scene reads "Video 2"). One `line`, then a first-time `whyShort` card for students. Warm-up has no card. Fin has neither. Dismiss keys: `movietalk-synopsis`, `movietalk-video`, `movietalk-dialogo` (one per kind, shared across scenes). Teachers skip the cards. The **Cómo** sheet uses the same two sections. Scene video's ¿Por qué? is the presentation Preguntas paragraph. No second scene heading under the one-liner: Video goes to the player, Diálogo to the character band. The Diálogo `line` includes the character-mark tap; tap-outside lives in Cómo.

### Presentation Lesson Page (detailed)
Classroom only. `session_type = "presentation"`. Catalog lives in `presentation_prompts`. Route: `/presentation?session=`.

**Header zone:**
- Main header: lesson type "Presentación", presentation title, CEFR, Progreso / Inicio (teacher: Inicio only)
- Subheader: warmup has no part row and no dots. Inside a segment, a part switcher in `label-md` above the progress dots. The label is the segment title, like `Part 1 (History of Christmas)`. Wrapped rows sit 4px apart (`gap-y-1`) on the 20px label line. Same dot widget as stories. Open-question parts have 4 dots (Vocabulario, Preguntas, Video, Respuestas). A part whose questions are all multiple choice or true/false skips Preguntas, so it has 3 dots. No "Paso N de N" text.
- Current part uses `text-text-primary`. Other parts are muted during live class for students (visible, not tappable). Teacher, post-class review, and later consumer self-study can tap a part. A tap keeps the same inner step (Video stays Video).

**Before class (students):** title plus warmup text if present. Message that class has not started. Vocab, questions, and video stay closed. Teacher is not locked and can walk the full lesson to prep.

**Content zone:**
- Warmup: English discussion prompt in a white card (`story-body` Lora). No input. Teacher-only "Empezar".
- Vocabulario / Preguntas / Video / Respuestas: `StepInstructions` from `PRESENTATION_COPY` at the top of the panel, then a `MicroExplanation` why card for first-time students (not teachers; Video has no why). Live Respuestas uses `instructionsLive`; review uses `instructions`.
- Vocabulario: vertical list of cards (white, `--paper-line` border, 16px radius, 16px padding). English in Lora (`story-body`). Spanish in Roboto Flex (`label-md`, `--text-secondary`). Catalog example sentence in italic muted text. Session example note underneath when present. Teacher can edit Spanish (catalog) and add/edit a session-only example note from a small lightbox (`teaching-note-modal`). Teacher can add a word (Agregar palabra) or remove one (Quitar de la lista). New words land in A-Z order. Adds and removes write the catalog and show up on student phones.
- Preguntas: numbered list. Open questions are text only. Multiple choice shows lettered options (`A)`). True or false shows "True or false". No inputs on this step. This step is omitted when every question in the part is multiple choice or true/false.
- Video: 16:9 `ClassroomYoutubePlayer` (rounded 16px, paper-line border). Same live lock / review solo rules as Traducción. Overlay "Toca el video para oír" until the first tap.
- Respuestas, live teacher: open questions stay a textarea plus Listo. Multiple choice and true/false are one-tap options (44px, `A)` letters, `True` / `False`). Listo publishes the choice. After Listo, the correct option gets a moss border and "Respuesta correcta". A wrong tap gets a clay border. No score.
- Respuestas, live student: open questions stay closed until Listo. Multiple choice and true/false can be tapped. After Listo, the same correct and wrong marks appear. No score.
- Respuestas, after class: open questions stay a textarea plus "Ver respuesta". Closed questions use the same option buttons, then Ver respuesta shows the marks.
- Done: centered message "Eso es todo. Vuelve a este link después de clase para repasar."

**Bottom navigation:**
- During live class, only the teacher sees Atrás / Siguiente pills. Students follow the teacher's step on their phones (broadcast plus a short poll, same idea as the YouTube lock). They still see the part row so they know how many videos are coming.
- After the 90-min window, students get the same pills and can tap parts to jump. Consumer self-study uses that same free nav.

Keep YouTube in review mode with normal controls. No pronunciation. No group work.

### Audio course lesson (Iplo)

Self-paced only. `stories.kind = audio_course`. Route `/lesson/[slug]`. No step dots, no word flags, no Nueva clase row. Students get the same lesson-mode identity header as stories (sticky, paper-header, Curso / Progreso / Inicio) plus a quiet glass `?` bar (`surface=leccion`, story id, no session). Teacher, preview, and logged-out free preview hide `?` (submit requires an account; there is no anonymous Preguntas queue). No browsing tab bar on the lesson.

**Header:** type "Audio", lesson title, level. No word count. **Curso** sits before Progreso and opens `/course/{id}`.

**Stage:** one column, max 672px, paper background. A mode chip (Escucha during narration, Traduce once the question and the field are on screen) uses the 16px card radius and keeps a reserved row so the line does not jump. English uses headline-lg, centered. The current English word takes an accent-soft wash, 200ms, and jumps with reduced motion. Spanish teaching is a caption, not a paragraph: `body-main`, `--text-primary`, centered, max 18rem. English, the Spanish caption, and the question start at the same place, 20dvh below the chip. The field continues down from the question. One sentence at a time. A sentence that fits in three lines stays whole. A longer sentence breaks on a comma or clause, then on a word, never mid-word. No highlight on Spanish. A lead such as "Otra vez" or "Ahora di" is its own caption while those words play. When the question starts, that caption goes away and the question appears with the input. The question audio keeps playing. The audio pauses after the question. The question does not include the lead. The prompt uses story body type, a label above the field ("En inglés"), and the same right-aligned primary as Drill Lab. "No sé" is quiet text. The read-only field and the check or X appear with the spoken model line and leave with it: `--success-bg` and a `--success` border on a hit, `--error-bg` and an `--error` border on a miss. The miss line uses `--error`. If that prompt has no spoken model, the field and the line stay for the 2.5 second hold. No sound. No entrance animation. No score.

**Transport:** the existing sticky audio bar. Seek, back 15 seconds, play in the center, forward 15 seconds. No speed. Times on the bar are the recording position. Forward 15 seconds stops at the next unanswered question until the lesson has been completed once. Once the audio has paused for the answer, play and forward stay disabled.

**Blocked:** "Ya practicaste esta lección hoy. Vuelve mañana." No player.

**End:** "Listo." Day 23 adds "Listo. Ya puedes seguir con English for Latinos 1." One action under that line, before Palabras: **Siguiente** when the next day exists and is unlocked, otherwise **Volver al curso**. Both are the 48px accent button. Under that, **Palabras de hoy** (`headline-md`) and one `body-main` `--text-muted` line: "Escuchaste y usaste estas palabras hoy." The words are the same 16px chip as Escucha / Traduce, wrapping, centered, `lang="en"`, capped at 12, first-seen order from the expected answers. No counts, no streaks. The list sits after the audio, the way [Quizlet](https://mobbin.com/screens/96d1ddfe-0b36-4811-a89d-7a6f8bac1a05) puts "Terms from this round" under the closing line. A scored or streak recap is out.

An Iplo course with fewer than 23 lessons meters the lessons that exist (`2/5`). It does not say the course is finished. The course page says the rest are not in the app yet.

### Self-paced course list

Browsing mode. Route `/course/[courseId]`. The tab bar stays and no tab is active. Header is browsing chrome: Profe Kyle, student `?` (`surface=lecciones`, next to Perfil), then Perfil. Teachers and preview omit `?`; teacher account link is Inicio to `/teacher`. Signed-in students need a published course and a grant. Teachers can open it, including an unpublished course, and can open every day. Teacher preview follows the published course at that preview level. Anyone else sees the existing course-denied message. Logged-out visitors go to login.

Title is the course name (`headline-lg`). The meter matches the Inicio card. Rows are only lessons that exist, in order, 8px apart, at least 48px tall. A done row is a white card with a moss check and links back to that day. The current row is an accent-soft fill with an accent border and links. A locked row is muted text and does not link. Reference: [Speak's course list](https://mobbin.com/flows/0d99978e-02fb-4583-aac4-919e2be0cdc7) for the named vertical list, and [Duolingo's section index](https://mobbin.com/flows/80ea8db0-5785-4e9a-a01d-4ff8694634ba) only for a fraction plus one locked sentence. No path, stars, or scores.

When the planned count is higher than the lessons attached, one line under the list: "Las demás lecciones todavía no están en la app." Do not draw the missing days. **Completaste el curso.** only when that planned set is in the catalog and completed.

### Conversation Lesson Page (detailed)
Classroom only. `session_type = "conversation"`. Catalog lives in `conversation_prompts`. Route: `/conversation?session=`. Single page with no step nav until Vocabulario de la clase is visible. Then two steps: Conversación, then Vocabulario de la clase. Live students keep the single page. Teacher step nav stays even when the list is empty.

**Header zone:** lesson type "Conversación", prompt title, CEFR. Dots only when the vocab step is visible.

**Content zone:**
- Optional theme line (`label-sm`, `--text-secondary`).
- Then `StepInstructions` from `CONVERSATION_COPY` with the title hidden (the header already says Conversación). One `line` plus a 44px **Cómo** on the same row. The sheet uses ¿Qué hago? and ¿Por qué?. Same copy in live class and after class. The sheet says "seis rondas" even when the teacher picks another plan.
- First-time students get a `MicroExplanation` why card (`dismissKey` `conversation`) under the one-liner. Teachers skip the card. Vista de estudiante shows it.
- Teacher plan fieldset, round card, numbered questions, recording banner, and Terminar clase stay as they were, under the onboarding block.
- Vocabulario de la clase is its own step, not a block under the questions. Opening it does not pause or reset rounds. When step nav is showing, the student `?` uses the lesson step-nav placement. With no step nav, the quiet `?` bar stays.

### Teacher student detail (`/teacher/classes/[id]/students/[studentId]`)
Desktop-first center column (max 960px). Same cards, labels, and `LocalDateTime` as the rest of `/teacher/*`. No student chrome.

**Section order:**
1. Course breadcrumb (`text-sm` muted) + student name (`headline-lg`) + one-line subtitle.
2. Observación (`headline-md`) + tag form. On this page the form is three family fields in a row from 1024px (`lg:grid-cols-3`, 20px gap): Errores comunes, Sonidos, Gramática. Each field has its own datalist, Marcar, and chips. One Nota + Guardar below. Notas de clase after Terminar clase keeps the single Etiqueta field.
3. Ficha (`headline-md`). Five `h3` blocks (`text-sm font-semibold`), 16px (`mt-4`) between them, always rendered so empty states do not collapse the layout:
   1. Banderas activas
   2. Errores frecuentes
   3. Palabras que no entendió
   4. Sonidos débiles
   5. Tus observaciones
4. Per-session list (or "Todavía no hay clases en este curso.").

Empty Ficha copy is muted body text, no Lucide empty icons. IPA in Sonidos débiles uses `.ipa-text` only. Ficha never shows accuracy, fluency, percents, or trends.

