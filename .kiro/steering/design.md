# Design Steering: Biley7 Portfolio

Always applies. Static site, no build step: `index.html`, `css/style.css`, `js/main.js`, `assets/`. Stack is plain HTML/CSS/JS plus GSAP and ScrollTrigger from CDN.

## 1. Reference findings (nature-portfolio.html)

Only structure and behavior were extracted. None of its text, branding, imagery or video is reused.

### Layout structure
- One fixed full-viewport stage. Everything else is fixed "chrome" laid over it: wordmark top-left, menu button top-right, short bio bottom-left, colophon bottom-right, a small cue bottom-center.
- Chrome sits at the page edges and never in the middle. The content area is left empty so the main visual carries the page.
- The header uses `mix-blend-mode: difference`, so it stays legible over any background.
- Secondary views (flat grid, lightbox, menu) are full-viewport overlays toggled by a class on `body` (`gridview`, `lit`, `menuopen`). Chrome hides itself per state.
- Responsive breakpoints at 900 / 768 / 640 / 380 px, plus a short-landscape rule (max-height 520px). Below 768px secondary text is dropped before anything is shrunk.
- Safe-area insets are respected on all fixed elements. Tap targets are at least 44px.

### Spacing rhythm
- One page gutter token: `clamp(14px, 2.6vw, 34px)`. Every edge offset is a multiple or fraction of it (x0.35, x0.8, x1, x2.4, x3.4, x4).
- Type scale is fluid with `clamp()`: headline 25 to 55px, wordmark 19 to 27px, body 12 to 13.5px.
- Small uppercase labels use wide tracking (about .18 to .26em) at 10 to 11px.
- Gaps between related items are small (4 to 14px). Gaps between groups are large and tied to the gutter.

### Scroll and animation patterns
- Load sequence: splash with a thin progress bar, then intro film, then a veil fade to black, then the page is revealed. Chrome fades in (1.2s) only after reveal.
- Headline reveal: each word is its own span with `--i`. Words rise from `translateY(.42em)` and fade in, with delay `base + i * .085s`.
- A single easing curve is used everywhere: `cubic-bezier(.22,.61,.36,1)`. Durations are .4 to .85s for UI and about 1.1s for hero text.
- The scroll track is deliberately short (116vh). Scroll drives one thing only, a small dolly, and is clamped so it cannot overshoot.
- Depth cue: far items are dimmed with a flat dark wash instead of a filter, which keeps it cheap to composite.
- Cursor: small dot that grows into a ring over interactive elements.
- Lightbox uses FLIP: the plate flies from the clicked item's rect to center and back, so it reads as the same object coming forward.
- `prefers-reduced-motion` collapses animation and transition durations to near zero.

### Section transitions
- Transitions are state changes, not scroll sections. Opacity plus a small blur or translate (.55 to .75s) swaps one view for another.
- The menu is a full-screen panel that wipes in over .85s. The header switches from blend mode to normal while it is open.
- Hand-offs are masked by a flat black veil so no frame shows a jump.

### What this project adapts (and what it does not)
- Adapted: the fixed-chrome-on-edges layout, the gutter token, word-by-word headline rise, single easing curve, full-screen menu panel, reduced-motion handling.
- Not adapted: the 3D sphere, the intro film, the splash, the lightbox. This site is a normal scrolling page with colored sections.
- Section changes use hard color shifts with a ridgeline edge, not a fade between views.

## 2. Palette tokens

Define as CSS custom properties on `:root`. Use only these. No new hex values in components.

| Token | Hex | Use |
|---|---|---|
| `--night` | `#0E1B2C` | Hero and footer ground, primary dark text |
| `--pine` | `#14352B` | Darjeeling section ground, ridge layers |
| `--tea` | `#4F7A3A` | Tea-terrace ridges, links on paper |
| `--mist` | `#DCE6E8` | Sky, soft dividers, text on dark |
| `--alpen` | `#F2A07B` | Sunrise accent, hover state |
| `--gold` | `#F6C760` | Christmas lights, key highlights |
| `--train` | `#2C5C8F` | Toy-train blue, flat fills only |
| `--coffee` | `#5A3A25` | Warm secondary text on paper |
| `--berry` | `#B3262E` | Christmas red, sparing accent |
| `--paper` | `#F6EFE2` | Main light ground |

Rules:
- Text on `--night` or `--pine` is `--paper` or `--mist`. Text on `--paper` is `--night` or `--coffee`.
- `--gold` and `--alpen` are accents, not body text colors on paper (contrast).
- Gradients are allowed only as warm dawn tones (`--alpen` to `--gold`, or `--mist` to `--paper`). Never purple or blue gradients.

## 3. Fonts

Loaded from Google Fonts in `index.html`.

- Display: **Fraunces**. Headlines, large numerals, section titles.
- Body: **Work Sans**. Paragraphs, navigation, buttons.
- Labels: **JetBrains Mono**. Small caps-style labels, dates, coordinates, tags (10 to 12px, tracked).
- Accent: **Caveat**. Rare handwritten accents. Exception: the Contact section writes its three links (email, GitHub, LinkedIn) in Caveat. Nowhere else.
- Never use Inter, Roboto or Arial, including in fallback stacks. Fallbacks are `Georgia, serif` for display and `system-ui, sans-serif` for body.

## 4. Banned

- Purple or blue gradients.
- Glassmorphism: no `backdrop-filter`, no frosted translucent panels.
- Emoji used as icons. Use inline SVG or typography.
- Grids of identical rounded cards. Vary scale, alignment and format; use ruled lists, offset columns, or one large item with small satellites.
- Lorem ipsum or any filler copy.
- A centered "Hi, I'm Biley7" hero. The hero is left-aligned, asymmetric, and says something specific.
- Generic stock imagery. Use hand-built SVG, the author's own photos, or leave a clearly marked slot.

## 5. Motion

- Animate `transform` and `opacity` only. No animating `width`, `height`, `top`, `left`, `clip-path`, `filter` or `box-shadow`.
- Respect `prefers-reduced-motion: reduce`. In JS, skip GSAP animations and leave content in its final visible state. In CSS, remove transitions.
- Maximum one hero-level animation per viewport. Other motion in the same viewport must be small (hover, a 12px fade-up).
- Content must be visible without JS. Initial hidden states are set by JS (`gsap.set` / `gsap.from`), never by CSS.
- Easing: `cubic-bezier(.22,.61,.36,1)` in CSS, `power3.out` in GSAP. Durations .4 to 1.1s.
- ScrollTrigger: register once, use `scrub` only for the train, and refresh after fonts load.

## 6. Tone and content

- Warm, personal, specific. The two anchors are **Darjeeling** (tea terraces, morning mist, Kanchenjunga on a clear day, the toy train, Toy Train curves, first-flush season) and **Christmas** (December light, string lights, midnight service, cake, winter in the hills).
- First person, plain sentences, concrete nouns. No "passionate", "innovative", "cutting-edge".
- Any placeholder (names, dates, links, project details, email, photo slots) must be marked with `[EDIT]`, e.g. `[EDIT] Project title`. Do not invent facts about the author.
- Alt text describes the thing. SVG decorations are `aria-hidden="true"`.

## 7. Page structure (index.html)

Sections run along the Darjeeling Himalayan Railway line, from the plains up to the terminus.

1. **Hero** (night). Left-aligned headline, ridgeline SVG at the bottom.
2. **About** (paper), station label "Siliguri Junction". Three short sentences, copy uncertain parts marked `[EDIT]`.
3. **Skills** (pine), station "Kurseong". Groups: Languages, Frameworks, Tools, AI/ML. List only what appears in the author's own GitHub repos, never aspirational skills.
4. **Projects** (sage tone), station "Ghum". Four luggage-tag cards, see section 10.
5. **Contact** (night), station "Darjeeling". Email, GitHub, LinkedIn. One Caveat note.

Nav: sticky, solid `--night`. Name left, four anchor links (About, Skills, Projects, Contact), music button at far right. The music button is a reserved, disabled slot until audio exists. Below 760px the links drop to a second row.

Grid: 12 columns, `--gutter` gap, max width 1280px. Below 760px every child spans all 12 columns. From 760px up, sections place children by explicit column spans (for example head 1/span 5, body 7/span 6).

Type scale tokens: `--step--2` to `--step-5`, all `clamp()`. Do not set raw font sizes in components.

Spacing: `--pad`, `--gutter`, `--sec`. Anchor offset comes from `scroll-padding-top` on `html` only. Do not also set `scroll-margin-top` on sections.

Animation status: none yet. GSAP and ScrollTrigger tags are left out of `index.html` until motion is added.

## 8. Hero scene (exception to the one-animation rule)

The hero is an explicit, user-approved exception to "max one hero-level animation per viewport". It layers a staggered text reveal, scroll-linked parallax and sky shift, drifting mist, canvas snow, twinkling stars and a lit tree. Keep every other section to one animation.

- Structure: `.hero` is a tall track (240% of the stage). `.stage` is sticky inside it. Scrolling through the track drives the timeline.
- Layers: mountain, 5 pine ridges, 2 mist bands, tree. Each `.layer` has `data-k` (scroll sink as a fraction of stage height) and `data-mx` (mouse-parallax amplitude in px, desktop pointers only).
- Sky shift: two stacked gradients crossfaded with opacity (never animate gradient stops).
- Snow: canvas, 120 flakes (50 under 700px wide), paused when the tab is hidden or the hero is off screen.
- Reduced motion: no snow, no scroll timeline, no entrance, static stage.
- Ridge and tree geometry is generated static SVG, not built at runtime.

## 9. Toy-train rail and section tones

- Rail: a curved SVG track with a small `--train` toy train and steam puffs. Desktop: fixed on the left edge (44px wide). Below 760px: a 40px rail under the nav. It is built by `js/main.js` and hidden until JS adds `.has-rail`.
- Position math: no MotionPathPlugin. The train sits at `getPointAtLength(scrollProgress * length)` and is rotated to the path tangent. Progress is a GSAP `scrub` tween over the whole page (direct under reduced motion).
- Stations: Siliguri Junction (About), Kurseong (Skills), Ghum (Projects), Darjeeling (Contact). Each sits at the fraction of the page where its section reaches the top, so the train arrives as the section does. Real `<a href="#id">` links, so click and keyboard scroll to the section.
- States: hollow ring (not reached), gold dot (passed), gold dot with halo and mono label (section in view). Labels show only for the active station, or on hover and focus, so they never overlap.
- Rail colour flips light/dark per section (`data-rail` on each section, and on the footer) so it stays readable on pale tones.
- Do not name new classes `.station` or `.name`. They are already used (section labels, hero headline). Rail classes are `.rail`, `.stop`, `.stop-dot`, `.stop-name`.
- Section tones, dark to light: `--tone-1` pine (About), `--tone-2` pine 72% paper (Skills), `--tone-3` pine 40% paper (Projects), `--tone-4` paper with a faint alpen glow (Contact). With JS, four fixed layers crossfade by opacity and sections turn transparent. Without JS or under reduced motion, each section keeps its own static tone.
- Text colours per tone: t1 and t2 use paper text, t3 and t4 use night text. Keep contrast above 4.5:1 for body copy.
- Reveals: each section enters with translate-up plus opacity, once. Do not animate `clip-path`.
- Sticky chrome height is `--chrome-h` (nav plus the mobile rail). Use it for sticky offsets and `scroll-padding-top`.

## 10. Project tags

- Four luggage-tag / postcard cards, never generic rounded cards: static rotation per card (`--rot`), chamfered top corners (`clip-path`), a punched hole (`mask`), a twine loop (inline SVG), CSS paper texture, a dashed perforation under the image, and a station-style ink stamp ("Platform N" plus an event or domain label).
- Order: StopBucks, AEGIS-PROCURE MCP, SolGuard AI, Stupid Code. On desktop the second column sits lower so the grid does not read as a uniform row.
- Copy comes only from each repo's README: title, a Problem line, a Built line, a stack chip row, Code and Live links. Anything the README does not state is marked `[EDIT]`.
- Image: `https://opengraph.githubassets.com/1/Biley7/<repo>` with `loading="lazy"`. If it errors, JS shows the inline fallback SVG (`#tag-art` plus the project name).
- Motion: tilt on hover is transform only (pointer-driven `--rx`, `--ry` for fine pointers, a lift on keyboard focus). The GSAP reveal targets the `.tag-wrap` list item so it never fights the card's own transform.
- The SolGuard repo name ends with a dot: `github.com/Biley7/solguard-ai.`. Keep the dot in links and the OpenGraph URL.

## 11. Contact, footer, music, photo strip

- Contact: headline "Let's talk over a cup", an inline SVG coffee cup (`--train` mug, `--berry` band, gold star) with three steam paths looping via CSS (`transform` and `opacity` only). Links use Caveat (`.hand-link`) with a wavy `--berry` underline.
- Footer: "Made in Darjeeling hours before the deadline. Merry Christmas." plus the copyright and the photo credit line.
- Music: `<audio id="theme" src="assets/audio/theme.mp3" loop preload="none">`. Off by default. Choice saved in `localStorage` (key `bs-music`) inside try/catch. If the saved choice is on and the browser blocks autoplay, music starts on the first tap or key press elsewhere. Volume fades over 600ms with timers, not `requestAnimationFrame`, so a fade finishes in a background tab. The equalizer icon animates (`transform: scaleY`) only while audio is actually playing. If the file is missing, the button turns into a disabled "Music n/a".
- Photo strip: real photos only, from Wikimedia Commons, stored in `assets/img/`. Each needs the author and license in the footer credit line, linked to its Commons file page, plus a note that it was resized and cropped. Do not add a photo without a license and credit.
  - Satadru306, CC BY-SA 4.0 (Darjeeling, early morning)
  - Istiakuddin Ahmed, CC BY 4.0 (from Darjeeling)
  - Sudipto2cool, CC BY 4.0 (from the Sikkim side)
