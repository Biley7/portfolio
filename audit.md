# Production Readiness Audit: Binayak Roy Portfolio

Audit date: 2026-12-20. Mode: static read-only inspection. Line numbers refer to the files as they existed at audit time. Anything that needs a browser, device or network is tagged `[Requires Runtime Verification]`. Line numbers marked `~` are approximate (±3 lines).

---

## 1. Executive Summary & Scorecard

### Project Snapshot

| Item | Finding |
|---|---|
| Stack | Plain HTML, CSS and ES5-style JavaScript. GSAP 3.12.5 and ScrollTrigger from jsDelivr CDN (`index.html:869-870`). |
| Build tool | None. No `package.json`, bundler, linter, formatter, minifier or test runner. |
| Styling | One hand-written stylesheet (`css/style.css`, 544 lines) driven by CSS custom properties. No framework. |
| Deployment target | Not configured. No `vercel.json`, `netlify.toml`, `CNAME`, `404.html`, `robots.txt` or sitemap. |
| Version control | The folder is not a git repository (`git status` fails). There is no `.gitignore` or `README.md`. |
| Files | 8 files total: `index.html` (873 lines, 75 KB), `css/style.css` (544), `js/main.js` (412), 3 JPEGs (58 to 100 KB, 960 px wide, 242 KB combined), `assets/audio/README.txt`, `.kiro/steering/design.md`. |
| Third-party runtime dependencies | Google Fonts (4 families), jsDelivr (2 scripts), `opengraph.githubassets.com` (4 project images), 4 Vercel/GitHub/YouTube link targets. |
| Missing referenced asset | `assets/audio/theme.mp3` (`index.html:867`) does not exist. |

### Production Verdict: **Needs Fixes Before Launch**

The site is carefully crafted. It has a consistent token system, a semantic page structure, reduced-motion handling and a hero scene that animates only `transform` and `opacity`. It cannot ship as-is, though. Visible `[EDIT]` placeholder notes are rendered to visitors (`index.html:653`, `:792`), there are no Open Graph, Twitter, favicon or canonical tags, and the audio file the music button depends on is absent. A JS early-return also couples the project-image fallback to GSAP availability. Each issue is cheap to fix, and none is architectural.

### Marks Breakdown

| # | Category | Awarded | Max | % | Rationale |
|---|---|---:|---:|---:|---|
| 1 | File & Folder Architecture | 9 | 15 | 60% | Clean three-file split with no orphan CSS. Content is hard-coded in a 75 KB HTML file with four copy-pasted project cards, and there is no data layer, README or VCS. |
| 2 | UI/UX, Visual System & Consistency | 12 | 15 | 80% | Strong token set and consistent states. Raw hex, `rgba()`, px font sizes and magic z-indexes leak past the tokens. |
| 3 | Responsiveness & Cross-Device | 11 | 15 | 73% | Fluid type, `svh` fallbacks, safe-area insets and 44 px targets. The mobile chrome is tall and 320 px nav fit is borderline. `overflow-x:hidden` hides overflow instead of preventing it. |
| 4 | Performance, Assets & Animation | 10 | 15 | 67% | Compositor-only animation, `display=swap`, lazy images with dimensions. No WebP/AVIF or `srcset`, a render-blocking font stylesheet, third-party hot-linked images, and many always-running CSS animations. |
| 5 | Code Quality & Engineering | 6 | 10 | 60% | Readable, guarded, well commented. Early-return coupling bug, hard-coded hex in JS, large inline-generated SVG, no lint or tests. |
| 6 | Accessibility & Semantic HTML | 7 | 10 | 70% | Landmarks, a skip link, a single h1, `:focus-visible` and good alt text. Ambiguous repeated link text, 10 px text, and borderline contrast on mid tones. |
| 7 | Portfolio Essentials, SEO & Shareability | 4 | 10 | 40% | Title, description and viewport exist. No OG/Twitter/canonical/favicon/theme-color, no resume, visible placeholders. All `target="_blank"` links are correct. |
| 8 | Production Readiness & Security | 6 | 10 | 60% | No secrets, no `console.*`, no `innerHTML`. No SRI on CDN scripts, no 404 page, no deploy config, a missing audio file and no build or minification. |
| | **Total Score** | **65** | **100** | **65%** | |
| | **Letter Grade** | **C** | | | Solid craft with launch-hygiene gaps. A day of fixes moves it to the high 80s. |

---

## 2. File & Folder Architecture Audit

### Observed Repository Tree

```
portfolio-1/
├── index.html                      873 lines / 75 KB (≈ 500 lines are generated SVG + inline styles)
├── css/
│   └── style.css                   544 lines, one file, sectioned by comments
├── js/
│   └── main.js                     412 lines, one IIFE
├── assets/
│   ├── img/
│   │   ├── kanchenjunga-darjeeling-morning.jpg   84 KB, 960×355
│   │   ├── kanchenjunga-from-darjeeling.jpg      100 KB, 960×458
│   │   └── kanchenjunga-sikkim.jpg               58 KB, 960×374
│   └── audio/
│       └── README.txt              (theme.mp3 is referenced but absent)
└── .kiro/steering/design.md        design rules (tooling, not a deploy artifact)
```

### Architectural Assessment

- **Separation of concerns is correct for a no-build site.** Markup, presentation and behavior live in `index.html`, `css/style.css` and `js/main.js`. Assets are in `assets/img` and `assets/audio`. Names are lowercase and kebab-case throughout.
- **No orphan CSS.** A script comparing every class selector in `style.css` against `index.html` and `main.js` found no unused class. This is unusually good.
- **Section comments in CSS** (`style.css` "1. Hero scene" through "Toy-train progress rail") make a single large file navigable.
- **Content and layout are fused.** Project, skill and contact content live inside the markup. There is no data file. Adding a fifth project means copy-pasting about 24 lines of HTML and hand-editing `--rot`, the tag number, the stamp and `id="tag-0N"`.
- **Generated artifacts are checked in as hand-editable source.** The hero has ~76 inline-styled star `<i>` elements (`index.html:93-168`) and tree/ridge geometry with lines over 1,200 characters (`index.html:183, 324, 435, 518, 578, 623, 624`). The steering doc says this geometry is generated, but no generator is in the repo. The output cannot be regenerated or tweaked reproducibly.

### Structural Issues

| # | Issue | Path |
|---|---|---|
| S1 | No generator script or source for the hero SVG, so the 500-line SVG block is an unreproducible artifact. | `index.html:76-640` |
| S2 | Four near-identical project cards duplicated by hand. | `index.html:695-790` |
| S3 | Referenced file missing. | `index.html:867` → `assets/audio/theme.mp3` |
| S4 | Single 412-line IIFE mixing five unrelated concerns: snow, music, rail, tag fallback and tilt, scroll animation. | `js/main.js:1-412` |
| S5 | No `README.md`, `.gitignore`, license or git history. Nothing documents how to run, edit or deploy the site. | repo root |
| S6 | `.kiro/steering/design.md` would be published if the folder is deployed as-is. | `.kiro/` |
| S7 | `assets/audio/README.txt` is an instruction file inside the public asset path. It would be served publicly. | `assets/audio/README.txt` |
| S8 | Image filenames are descriptive, but the footer credits and file-page links are hand-synced to filenames. | `index.html:855-866` |

### Recommended Target Architecture (documentation only; nothing moved)

```
portfolio/
├── README.md                    how to edit, preview, deploy
├── .gitignore
├── index.html                   shell + sections, no generated SVG
├── 404.html
├── robots.txt, sitemap.xml
├── site.webmanifest
├── favicon.svg, favicon.ico, apple-touch-icon.png
├── og-image.png                 1200×630
├── resume.pdf                   (or a deliberate omission)
├── css/
│   ├── tokens.css               :root custom properties only
│   ├── base.css                 reset, type, focus, utilities
│   ├── layout.css               grid, nav, sections
│   └── components/ hero.css rail.css tags.css contact.css
├── js/
│   ├── main.js                  bootstraps modules
│   ├── snow.js  music.js  rail.js  tags.js  reveals.js  hero.js
│   └── vendor/gsap.min.js ScrollTrigger.min.js   (self-hosted, or keep CDN with SRI)
├── data/projects.json           rendered at build time, or a tiny <template> renderer
├── assets/
│   ├── img/   *.avif *.webp *.jpg   (+ 480/960/1440 widths)
│   ├── svg/   hero-*.svg            (extracted, <use>-referenced)
│   └── audio/ theme.mp3 / .ogg
└── tools/gen-hero-svg.mjs           the generator referenced in the design doc
```

---

## 3. Detailed Category-by-Category Evaluation

### 3.1 File & Folder Architecture & Maintainability: **9 / 15**

**What Was Done & How:** A three-file static site with a small asset tree and a comment-sectioned stylesheet. There is no build step.

**What Works Well**
- Zero unused CSS classes across 544 lines.
- Predictable naming. Section classes `.sec--t1` to `.sec--t4` map directly to tokens `--tone-1` to `--tone-4` (`style.css` tokens block).
- JS is a single strict-mode IIFE with no globals leaked (`main.js:1-2`).
- The design steering file documents intent and lets a new contributor understand why choices were made.

**Gaps & Technical Debt**
- Content is welded to markup (`index.html:695-790`). Adding a project requires edits in 6 places per card.
- `index.html` mixes authored content with ~500 lines of machine-generated SVG (`:76-640`), so diffs and reviews are noisy.
- `main.js` is a single scope with a late conditional `return` (`:167`, `:341`) that makes module order load-bearing (see 3.5).
- No README, VCS or `.gitignore` (S5). The `.kiro/` folder and `assets/audio/README.txt` are deployable noise (S6, S7).

### 3.2 UI/UX, Visual System & Design Consistency: **12 / 15**

**What Was Done & How:** A token layer in `:root` (`style.css:1-39`) defines the palette, four font families, an 8-step fluid type scale (`--step--2` to `--step-5`), spacing (`--pad`, `--gutter`, `--sec`), layout (`--maxw`, `--nav-h`, `--chrome-h`), easing and safe-area values. Sections have four tone tokens with a JS-driven opacity crossfade.

**What Works Well**
- Excellent token coverage. Almost every colour is `var(--*)` or `color-mix()` on tokens (for example `.tag-body` paper texture, `.ridge-1` to `.ridge-5`).
- Single easing token `--ease` used for UI transitions.
- Hover, focus and active states exist for nav links (`.nav-links a:hover`), tags (`.tag:hover`, `.tag:focus-within`), rail stops (`.stop:hover .stop-name`, `.stop:focus-visible`), hand links and credit links.
- `:focus-visible` is globally defined, with a darker outline on light sections (`style.css` `.sec--t3 :focus-visible,.sec--t4 :focus-visible`).
- Zero `!important`. Zero `backdrop-filter`. Banned items from the design rules are respected.
- Reduced-motion blocks exist next to the features they affect (hero, tags, rail, steam).

**Gaps & Technical Debt**
- **Raw colour leakage:** 9 `rgba()` literals in `style.css` (nav border, `.skill-row`, `.contact-list`, `.hero-copy` text-shadow, `.rail` border). These are palette values written as numbers. Hex literals appear in `index.html:46-59` (train fills `#2C5C8F`, `#F6EFE2`, `#0E1B2C`, `#F6C760`), in `index.html:80-82` (gradients) and in `main.js:45` (`"#F6EFE2"`). The design steering says "no new hex values in components".
- **Raw font sizes** bypass the scale although the design doc forbids them: `.stamp-top` 12 px, `.stamp-sub` 10 px, `.credits` 12 px, `.stop-name` 10 px on mobile (`style.css:359, 369, 370, 455, 537`).
- **Z-index is untokenized.** Values 200, 100, 50, 5, 4, 2, 1, 0, -1 are scattered (`style.css:74, 97, 161, 192, 197, 207, 232, 264, 275, 363, 526, 534`). The rail (50) and nav (100) relationship is implicit.
- **Inline styles:** `style="--rot:…"` (`index.html:695, 719, 743, 767`), `style="--r:…"` (`:834, 838, 842`), `style="position:absolute"` on the sprite SVG (`:63`) and ~76 star styles (`:93-168`). Custom-property inline styles are acceptable. The `:63` one is not, because it belongs in CSS.
- `--tone-4` is a gradient with `--alpen` mixed into `--paper`. It is a warm dawn tone, so it complies.

### 3.3 Responsiveness & Cross-Device Integrity: **11 / 15**

**What Was Done & How:** Mobile-first CSS with a single main breakpoint at 760 px plus 900 px for the projects grid. Fluid `clamp()` type and spacing. The 12-column grid collapses to a single column (`.grid > *{grid-column:1 / -1}`). `svh` is layered after `vh` for the hero (`.hero`, `.stage`). Safe-area insets are applied to wrap, nav, cue and footer.

**What Works Well**
- Tap targets use `--tap: 44px` on nav links, music button, rail stops, tag links and contact links.
- The rail rebuilds its geometry from measured size and re-evaluates on breakpoint change (`main.js:301-302`).
- Stamps, long email and LinkedIn URL use `overflow-wrap:anywhere` on `.hand-link`.
- Desktop shifts `.wrap` by 56 px so content clears the fixed rail (`style.css` desktop block).

**Gaps & Technical Debt**
- **Tall fixed chrome on phones.** Under 760 px, `--nav-h:93px` plus `--rail-h:40px` equals 133 px of fixed chrome. That is about 20% of a 667 px-high screen and about 35% in phone landscape (375 px high). There is no short-landscape rule. `[Requires Runtime Verification]`
- `--nav-h:93px` is a hard-coded number that must match the real two-row nav height. The JS measures it separately (`main.js` `chromeH`), so the CSS and JS can disagree if fonts or line-height change.
- **320 px nav fit is borderline.** Four mono links at 11 px with 0.16em tracking, 4 px padding and ~13 px gaps total about 291 px against about 292 px available. `.nav-links` has no `flex-wrap` or overflow handling. `[Requires Runtime Verification]`
- `body{overflow-x:hidden}` (`style.css` Base block) hides horizontal overflow instead of preventing it. Several elements intentionally exceed the viewport (`.layer` at `left/right:-4%`, `.mist` at 200% width, `.stamp` at `right:-8px`). Because the overflow is masked, a regression will be invisible.
- The hero track is 240% of the stage height. On a short viewport this makes a long scroll before any content appears. `[Requires Runtime Verification]`
- Tree height `clamp(250px, 66%, 620px)` may collide with the hero copy on short, narrow screens. `[Requires Runtime Verification]`

### 3.4 Frontend Performance, Assets & Animation Health: **10 / 15**

**What Was Done & How:** Scroll-driven hero via GSAP `scrub` on `transform` and `opacity`. Canvas snow capped at DPR 2, with 120 flakes (50 under 700 px). Snow pauses when hidden or off-screen (`main.js:60-70`). CSS keyframes for stars, bulbs, mist, steam and the equalizer animate only `transform` or `opacity`. Local images have intrinsic `width`/`height`, `loading="lazy"` and `decoding="async"`.

**What Works Well**
- No layout-affecting properties are animated. A review of every `@keyframes` (`eq`, `twinkle`, `drift`, `bulb`, `pulse`, `sway`, `steam`, `puff`) and every GSAP tween shows `transform` and `opacity` only.
- `prefers-reduced-motion` is honored in CSS (4 blocks) and JS: `reduce` skips snow (`main.js:73`), the hero timeline, reveals and tone crossfade (`:341`).
- Fonts: `preconnect` to both Google hosts and `display=swap` (`index.html:8-10`). Smooth scroll is gated by `prefers-reduced-motion:no-preference`.
- Snow loop uses a delta-time clamp (`Math.min(0.05, …)`) and an IntersectionObserver gate.
- Mouse parallax uses `gsap.quickTo`, and tilt uses `requestAnimationFrame` coalescing (`main.js:~322-335`).
- Timer-based audio fade (completes in background tabs) is a thoughtful detail (`main.js:~117`).

**Gaps & Technical Debt**
- **Font stylesheet is render-blocking** (`index.html:10`). It requests 4 families with 8 style/weight combinations plus the Fraunces optical-size axis. There is no `preload` for the display face used in the LCP h1 and no subsetting. Estimated payload is 150 to 300 KB. `[Requires Runtime Verification]`
- **Hero LCP is JS-gated.** `gsap.from(".hero-copy .line > span", { yPercent: 115 … delay: 0.2 })` (`main.js:~364`) delays the h1 by at least 0.2 s plus 1.1 s of motion. `[Requires Runtime Verification]`
- **No modern image formats or responsive sources.** The three JPEGs are served at 960 px with no `srcset`/`sizes`, WebP or AVIF (`index.html:835-843`). They are small enough (242 KB combined) that the penalty is modest.
- **Four project images are hot-linked** from `opengraph.githubassets.com` at 1200×600 (`index.html:701, 725, 749, 773`). They add a third-party origin with no `preconnect`, an uncontrolled payload and a dependency on GitHub's uptime. The fallback exists, but see the early-return bug in 3.5.
- **Many perpetual animations.** The hero runs about 76 twinkling stars, ~dozens of tree bulbs, 2 mist layers (150 s and 80 s) and `pulse` loops continuously (`style.css` `.stars i`, `.bulb`, `.mist-a/.mist-b`, `.tree-star`). Compositor culling of off-screen elements is browser-dependent. Nothing pauses them when the hero scrolls away (unlike the snow). `[Requires Runtime Verification]`
- **Permanent `will-change:transform`** on `.layer` and `.mist` (`style.css:~208-224`) keeps about 9 large promoted layers alive for the full page, even when the hero is gone.
- **Snow draws one `beginPath`/`fill` per flake per frame** (`main.js:~50-58`). It could be batched into a single path per alpha bucket. This is low impact.
- **GSAP + ScrollTrigger** add about 2 requests and about 70 KB gzip from a CDN, with no `defer`. They are at end-of-body, so the blocking cost is small. A CDN outage disables the rail and all motion (the page remains readable).
- **`drop-shadow` filters on rotated, clipped, masked `.tag` elements** (`style.css` `.tag`, `.tag-body`) re-rasterize on hover and tilt. Four elements only. `[Requires Runtime Verification]`
- `ScrollTrigger.refresh()` is called after `document.fonts.ready` (`main.js:304`). That is good practice. There is no refresh after the remote GitHub images load, but those use fixed aspect-ratio boxes, so layout is stable.

### 3.5 Code Quality, State & Engineering Standards: **6 / 10**

**What Was Done & How:** A single strict-mode IIFE with ES5 syntax (`var`, function expressions) organized by banner comments. No state library, which is correct at this scale.

**What Works Well**
- Defensive coding: `if (!btn || !audio) return`; try/catch around `localStorage` (`main.js:~103-104`); feature checks for `ResizeObserver`, `IntersectionObserver`, `document.fonts`.
- Music handling is thorough. It covers `NotAllowedError`, `AbortError`, missing file, first-gesture arming and a `want` flag to resolve races.
- No dead code, no commented-out code, no `TODO`, no `console.*`, no `debugger` (confirmed by grep).
- Comments explain *why* (for example the timer-versus-rAF decision).

**Gaps & Technical Debt**
- **Early return skips unrelated features.** `if (!window.gsap || !window.ScrollTrigger) return;` (`main.js:167`) sits above the project-tag block (`~309-339`). If the CDN fails or is blocked, the project-image error fallback (`tag.classList.add("is-fallback")`) and tilt never run. The failure the fallback exists for (an external image failing) is then left unhandled in the very scenario where a third-party host is already down. Move the tag block above line 167 or into a separate module.
- **Missing audio is detected late.** The `error` listener only fires after a load attempt. With `preload="none"` the button reads "Music off" and appears functional until the first click, when `play()` rejects and `giveUp()` runs (`main.js:~121-135`). If `localStorage` says "on", the file is requested on every load and 404s.
- **Magic numbers.** Station inset 14, wave counts, `300`, `22 + 9 * sin`, scale `0.85`, thresholds `0.002`, `top 72%`, `top 60%`, and `top 95%/55%` have no named constants (`main.js:~196-300`).
- **`COUNT` for flakes is computed once** from `innerWidth` and does not adapt after rotation or resize (`main.js:~22`). Minor.
- **No listener teardown.** `visibilitychange`, `pointermove`, `resize` and ScrollTrigger handlers are never removed. Acceptable for a one-page site with no SPA navigation. It becomes a leak if this is ever embedded in a router.
- **Hard-coded section IDs in JS** (`["#skills","#projects","#contact"]`, the reveal map at `~348-356`) couple the script to markup. Station order is also coupled to `layers[k + 1]` indexing in the tone layers.
- **No linting, formatting or tests.** There is no ESLint, Prettier, HTML validation or link checker in the repo.
- **Global `var layers`** is declared twice in different function scopes inside the one IIFE (`~345` in a nested IIFE and in the `if (stage)` block). They are scoped correctly today but this is confusing.

### 3.6 Accessibility (a11y) & Semantic HTML: **7 / 10**

**What Was Done & How:** Landmark structure `header` > `nav`, `aside` > `nav`, `main`, `footer`. A skip link targets `#main`. Each section is labelled via `aria-labelledby`. Decorative SVGs, the snow canvas, stars and tone layers are `aria-hidden`.

**What Works Well**
- Heading outline is clean. There is one h1 (`index.html:636`), h2 per section and h3 per project. No skipped levels.
- Skip link (`:15`), visible on focus (`style.css` `.skip-link:focus`).
- Icon-only music button has a dynamic `aria-label` and `aria-pressed` (`index.html:27`, `main.js:~85`).
- Meaningful, specific alt text on every photo (`index.html:835-843`). Fallback SVGs use `role="img"` with labels.
- `aria-current="location"` is applied to the active rail stop (`main.js:~288`).
- `html lang="en"`, and `scroll-padding-top` set from `--chrome-h` so anchor targets are not hidden under sticky chrome.
- Cup illustration carries a text alternative.

**Gaps & Technical Debt**
- **Ambiguous repeated link text.** Four "Code →", three "Live →" and one "Demo video →" appear with identical text (`index.html:~712-716, 736-739, 760-763, 784-787`). A screen-reader link list cannot tell them apart. Add a visually hidden project name or `aria-label`.
- **Two navigation systems.** The rail is an `aside` with a nested `nav` of four anchors duplicating the primary nav. It adds eight tab stops and extra landmarks. `[Requires Runtime Verification]` with a screen reader.
- **Tiny text:** 10 px (`.stamp-sub`, mobile `.stop-name`) and 12 px (`.stamp-top`, `.credits`) text, with body weight 300 (Work Sans Light) across the site (`style.css` `body{font-weight:300}`). Weight 300 at small sizes lowers effective contrast.
- **Contrast risks (computed estimates, `[Requires Runtime Verification]`).** On `--tone-2` (≈ `#53695E`), `--gold` `dt` text is about 3.7:1, below 4.5:1 when rendered under 24 px (`.skill-row dt`, `--step-1` is 19 to 24 px). `--mist` `dd` is about 4.7:1, which is a thin pass. Mid-crossfade states between tones (scrub on `#projects` top 95% → 55%) can place paper text over a lighter tone.
- **Tilt and hover motion** respects `reduce`, but `.tree:hover .orn` sway and snow are decorative with no pause control (WCAG 2.2.2 applies to auto-playing motion over 5 s: mist drift, stars, bulbs and steam). Reduced-motion users are covered. Others have no control.
- **Equalizer `<i>` elements** are inside an `aria-hidden` span, which is correct. The `title` fallback is set on failure only.
- The `.stop` links have names only from `.stop-name` at `opacity:0`. That remains accessible, but sighted keyboard users see the label only via `:focus-visible`, which is handled (`style.css`).

### 3.7 Portfolio Essentials, SEO & Shareability: **4 / 10**

**What Was Done & How:** One `<title>`, one meta description, a viewport tag with `viewport-fit=cover`. All external links open in new tabs with `rel="noopener noreferrer"`. Content is specific, first-person and credited.

**What Works Well**
- Specific, human `<title>` and description (`index.html:6-7`).
- Every `target="_blank"` link has `rel="noopener noreferrer"` (verified for projects, contact and credits, `index.html:~712-1866`).
- Project links point to real repos and deployments. Photo credits link to Commons file pages and licenses, which satisfies CC BY and CC BY-SA attribution.
- Contact is a `mailto:` link, so there is no spam-prone form endpoint to secure.

**Gaps & Technical Debt**
- **No social preview.** There is no `og:title`, `og:description`, `og:image`, `og:url`, `og:type`, `twitter:card` or `twitter:image` (`index.html:4-11`). Pasting the URL in WhatsApp, LinkedIn or Slack yields a bare link.
- **No favicon, `apple-touch-icon`, `theme-color` or manifest.** Browsers will request `/favicon.ico` and log a 404.
- **No `<link rel="canonical">`**, no `robots.txt`, no sitemap, no JSON-LD `Person` markup.
- **No resume or CV link or download** anywhere. For a student portfolio seeking internships this is the most common recruiter action.
- **Visible placeholders:** `[EDIT]` notes render on the live page at `index.html:653` and `:792`. They contain internal instructions ("Confirm year of study…", "StopBucks and SolGuard AI list their live URL in the GitHub website field…"). They are styled `.edit-note` with `.label`, so they are not hidden.
- **Fragile project preview URLs.** `https://github.com/Biley7/solguard-ai.` and the trailing-dot OpenGraph URL (`index.html:749, 762`) follow the repo's actual name per the design doc. A trailing dot is rejected by some validators and link checkers. `[Requires Runtime Verification]`
- **Contact CTA** is clear, with a large email link and GitHub and LinkedIn links. There is no form, so there is no validation or feedback to audit. That is a valid design choice.
- **Hero copy:** "Dec 2026" is hard-coded (`index.html:~634`), and the footer year is hydrated by JS with a static `2026` fallback (`:~859`). The copy will date quickly.

### 3.8 Production Readiness, Build & Security Hygiene: **6 / 10**

**What Was Done & How:** Static files with no build and no server code. No environment variables or secrets. DOM updates use `textContent` and `classList` only.

**What Works Well**
- Grep confirms zero `console.*`, `innerHTML`, `eval`, `debugger`, API keys or localhost URLs in `index.html`, `main.js` and `style.css`.
- Safe DOM: `year.textContent` (`main.js:9`), `label.textContent`, `setAttribute`. No injection surface.
- `rel="noopener noreferrer"` on every new-tab link prevents reverse tabnabbing.
- `localStorage` access is wrapped in try/catch, so private modes do not break the page.
- No cookies or trackers.

**Gaps & Technical Debt**
- **No Subresource Integrity or `crossorigin`** on the GSAP and ScrollTrigger CDN scripts (`index.html:869-870`). A jsDelivr compromise would execute arbitrary code on the page. Pin with SRI hashes or self-host.
- **No Content-Security-Policy** (meta or header), and none can be tested here because no host config exists. `[Requires Runtime Verification]`
- **Missing `assets/audio/theme.mp3`** (`index.html:867`) causes a 404 whenever music is toggled on or restored from `localStorage`.
- **No 404 page, no deploy config, no cache headers strategy.** The default host behavior applies.
- **No minification or hashed filenames.** `css/style.css` and `js/main.js` are served unversioned, so a deploy can leave visitors with stale JS paired with new HTML. Add query-string or hash versioning.
- **Third-party runtime dependencies** (Google Fonts, jsDelivr, GitHub OG images) leak visitor IPs to those origins. There is no privacy note. Self-hosting fonts avoids this.
- **Deployable noise** (`.kiro/`, `assets/audio/README.txt`) would be exposed publicly (S6, S7).
- **No automated checks** (HTML validate, link check, Lighthouse CI).
- **Not a git repo,** so there is no rollback path.

---

## 4. Portfolio-Specific Readiness Checklist

| Item | Status | Evidence |
|---|---|---|
| Hero clarity & above-the-fold performance | **WARN** | Left-aligned, specific h1 and tagline (`index.html:634-638`). LCP text is delayed by a GSAP entrance (`main.js:~364`) and a blocking font CSS (`index.html:10`). `[Requires Runtime Verification]` |
| Mobile responsiveness & horizontal-scroll safety | **WARN** | Fluid and safe-area aware, but `body{overflow-x:hidden}` masks overflow, the mobile chrome is 133 px tall, and 320 px nav fit is borderline. `[Requires Runtime Verification]` |
| Project cards, live/repo links & fallback states | **WARN** | Four complete cards with real links and an SVG fallback (`index.html:695-790`). The fallback logic is skipped when GSAP fails to load (`main.js:167`). Placeholder `[EDIT]` text at `:792`. |
| Contact section / validation / email CTA safety | **PASS** | `mailto:` plus GitHub and LinkedIn (`index.html:~820-832`). No form, so no endpoint or spam risk. The plain-text email is scrapeable, which is acceptable. |
| Resume / downloadable assets | **FAIL** | No resume or CV link or file anywhere. |
| Favicon, page title & Open Graph preview | **FAIL** | Title and description are present (`index.html:6-7`). No favicon, OG, Twitter or `theme-color`. |
| External link security (`noopener noreferrer`) | **PASS** | All `target="_blank"` anchors carry `rel="noopener noreferrer"`. |
| Console cleanliness & runtime error hazards | **WARN** | No `console.*` in source. Expect a 404 for `/favicon.ico` and, on music use, for `assets/audio/theme.mp3`. `[Requires Runtime Verification]` |
| Placeholder content removed | **FAIL** | `[EDIT]` notes are visible at `index.html:653` and `:792`. |
| Image alt text & lazy loading | **PASS** | Descriptive alt, dimensions and lazy loading on all `<img>` (`index.html:701, 725, 749, 773, 835-843`). |
| Reduced-motion support | **PASS** | CSS and JS both gate motion. |
| Photo licensing & attribution | **PASS** | Authors, licenses and file-page links are in the footer (`index.html:~855-866`). |

---

## 5. Prioritized Remediation Roadmap (Do NOT Implement)

### P0: Critical Launch Blockers

| ID | Issue | Location | Why It Matters | Recommended Fix Strategy |
|---|---|---|---|---|
| P0-1 | Internal `[EDIT]` instructions render on the public page. | `index.html:653`, `:792` | Looks unfinished to recruiters and exposes internal notes. | Resolve each note and remove the elements. Keep authoring notes in the README or an HTML comment. |
| P0-2 | No Open Graph or Twitter Card, so shared links show no preview. | `index.html:4-11` | The portfolio is shared by link on LinkedIn, WhatsApp and in applications. | Add `og:title/description/image/url/type`, `twitter:card=summary_large_image` and a 1200×630 `og-image`, using absolute URLs. Verify with a social debugger. |
| P0-3 | No favicon or icon set. | `index.html:4-11` | Guaranteed 404 on `/favicon.ico` and a blank tab icon. | Add an SVG favicon, `apple-touch-icon`, `theme-color` (`--night`) and optionally a manifest. |
| P0-4 | Referenced audio file is missing. | `index.html:867`, `assets/audio/` | The music button looks functional and then fails after a click. A saved "on" preference 404s on every load. | Either add `theme.mp3` (licensed, credited) or remove the audio element and button. If it stays, probe the file with a `HEAD` request or set the button disabled in markup. |
| P0-5 | Project-image fallback is skipped when GSAP fails to load. | `main.js:167` (return) vs `~309-339` | The scenario the fallback targets (third-party host failure) is not handled. | Move the tag block above the GSAP guard or into its own function called before it. |

### P1: High-Impact Improvements

| ID | Issue | Location | Why It Matters | Recommended Fix Strategy |
|---|---|---|---|---|
| P1-1 | No SRI or `crossorigin` on CDN scripts. | `index.html:869-870` | Supply-chain risk. A compromised CDN executes on your page. | Add `integrity` and `crossorigin="anonymous"`, or self-host under `js/vendor/`. |
| P1-2 | No resume or CV. | whole page | A primary recruiter action is missing. | Add `resume.pdf` and a link in nav or contact, with `download`. Or state a deliberate omission. |
| P1-3 | Font loading is render-blocking and heavy. | `index.html:10` | Delays first paint and LCP. | Trim weights and styles, subset to Latin, `preload` the Fraunces file used by the h1, or self-host WOFF2. |
| P1-4 | Hero h1 entrance delays LCP. | `main.js:~364` | h1 text is the likely LCP element and starts 0.2 s late. | Keep the headline visible at load and animate only secondary text, or shorten the delay. Measure with Lighthouse. |
| P1-5 | Repeated ambiguous link text ("Code", "Live"). | `index.html:~712-787` | Fails WCAG 2.4.4 for screen-reader link lists. | Add visually hidden project name inside each link, or `aria-label="StopBucks, source code"`. |
| P1-6 | Small text and borderline contrast on mid tones. | `style.css:359, 369, 370, 455, 537`; `.skill-row dt`, `body{font-weight:300}` | Legibility and WCAG 1.4.3 risk. | Raise the floor to 12 px or more, switch body to weight 400, and recheck `--gold` and `--mist` on `--tone-2` (the 3.7:1 gold text estimate). |
| P1-7 | Mobile fixed chrome is 133 px and `--nav-h:93px` is hard-coded. | `style.css` `@media (max-width:759.98px)` | Wastes viewport, worse in landscape. CSS and JS heights can diverge. | Add a `(max-height:520px)` rule that hides the rail or compacts the nav. Set `--nav-h` from a `ResizeObserver` in JS. |
| P1-8 | `body{overflow-x:hidden}` masks overflow. | `style.css` Base block | Hides regressions and can break `position:sticky` in some browsers. | Use `overflow-x:clip` on the specific wrappers that bleed (`.stage`), and test at 320 px. |
| P1-9 | Hot-linked GitHub OG images, no `preconnect`. | `index.html:701, 725, 749, 773` | Third-party latency and availability risk. Layout is protected by `width`/`height`. | Download and self-host optimized WebP screenshots, keeping the SVG fallback. |
| P1-10 | Add `canonical`, `robots.txt`, `sitemap.xml` and JSON-LD `Person`. | `index.html:4-11` | SEO basics for a single-page site. | Add after the production URL is known. |
| P1-11 | No `404.html` or deploy config. | repo root | Unknown URLs get the host default. | Add `404.html` in the site style and the host config (headers, cache, CSP). |

### P2: Code Quality & Polish

| ID | Issue | Location | Why It Matters | Recommended Fix Strategy |
|---|---|---|---|---|
| P2-1 | Raw hex and `rgba()` outside tokens. | `index.html:46-59, 80-82`; `main.js:45`; `style.css` (9 `rgba()`) | Palette drift. The steering file forbids it. | Use `fill="currentColor"` or CSS classes for the train. Read `getComputedStyle` for the snow colour. Add `--mist-a18` style tokens or use `color-mix()`. |
| P2-2 | Raw px font sizes. | `style.css:359, 369, 370, 455, 537` | Bypasses the type scale. | Map to `--step--2` or add a `--step--3` token. |
| P2-3 | Untokenized z-index scale. | `style.css:74, 97, 161, 192, 197, 207, 232, 264, 275, 363, 526, 534` | Stacking bugs are hard to reason about. | Define `--z-tone`, `--z-sky`, `--z-scene`, `--z-copy`, `--z-rail`, `--z-nav`, `--z-skip`. |
| P2-4 | Hand-copied project cards, content welded to markup. | `index.html:695-790` | Adding a project means editing 6 spots per card. | Move content to `data/projects.json` and render with a `<template>` or build-time script. |
| P2-5 | Generated SVG and stars checked in as source. | `index.html:76-640` | Hard to regenerate or review. | Add the generator script, or move scenes to `assets/svg/` and reference with `<use>`. |
| P2-6 | Split `main.js` into modules; name magic numbers. | `main.js:1-412` | Readability and the guard coupling in P0-5. | Use ES modules (`<script type="module">`) with `snow`, `music`, `rail`, `tags`, `hero`. Extract constants. |
| P2-7 | Perpetual CSS animations never pause. | `style.css` `.stars i`, `.bulb`, `.mist-a/b`, `.tree-star` | Battery and CPU cost after the hero scrolls away. | Toggle a `.is-offscreen` class (via the existing IntersectionObserver) that sets `animation-play-state:paused`. |
| P2-8 | Permanent `will-change:transform`. | `style.css:~208-224` | Holds GPU memory for about 9 large layers. | Apply only while the hero is on screen. |
| P2-9 | Snow draws per-flake paths. | `main.js:~50-58` | Minor CPU overhead. | Batch by alpha bucket into one path each. |
| P2-10 | Inline `style="position:absolute"` on sprite SVG. | `index.html:63` | Style hygiene. | Reuse the existing `.defs` class. |
| P2-11 | Add `README.md`, `.gitignore`, git history, lint and HTML validation. | repo root | Maintainability and rollback. | `git init`, README with edit/preview/deploy, and `html-validate`, `stylelint` and `eslint` configs. |
| P2-12 | Exclude `.kiro/` and `assets/audio/README.txt` from deploy. | repo root | Avoid publishing tooling notes. | Deploy ignore list, or move the notes into the README. |
| P2-13 | Hard-coded "Dec 2026" and year fallback. | `index.html:~634`, `:~859` | Content will date. | Make the label a decision, not a default, and review it each season. |
| P2-14 | Add CSS and JS cache-busting. | `index.html:11, 871` | Stale assets after a deploy. | Add a version query string or hashed filenames at deploy. |
| P2-15 | Trailing-dot repo URL. | `index.html:749, 762` | Some link checkers reject it. | Keep it if the repo name truly ends with a dot, and confirm both URLs resolve. |

---

## 6. Verification Checklist for Final Pre-Deploy

Static inspection cannot confirm any of these:

1. **Lighthouse (mobile, throttled)** on the deployed URL: LCP, CLS, TBT and total transfer. Check specifically whether the h1 is the LCP element and how long the font CSS blocks.
2. **Real-device test** on iOS Safari and Android Chrome. Check the sticky stage and the `svh` height, the 133 px mobile chrome, rail positioning, safe-area insets on a notched device, and scroll smoothness through the 240% hero track.
3. **Viewport sweep** at 320, 360, 375, 414, 768, 900, 1280 and 1920 px, plus phone landscape (about 375 px tall). Confirm no horizontal scroll with `overflow-x:hidden` temporarily removed in DevTools, and that all four nav links fit at 320 px.
4. **Keyboard-only walkthrough.** Tab order, skip link, visible focus on nav, rail stops, music button, tags and contact links. Check that the rail's extra tab stops are acceptable.
5. **Screen-reader pass** (VoiceOver and NVDA): landmark list, links list (repeated "Code" and "Live"), music button state announcements, and the rail `aria-current`.
6. **Contrast measurement** of `--gold` and `--mist` text on `--tone-2` and on mid-crossfade states, using DevTools or an axe scan.
7. **Reduced-motion check.** Enable "Reduce motion" at the OS level. Confirm no snow, no scroll timeline, static hero and visible content.
8. **No-JS and CDN-failure test.** Block `cdn.jsdelivr.net` and `opengraph.githubassets.com`. Confirm content is readable, project fallbacks appear (currently they will not, see P0-5) and the rail is hidden cleanly.
9. **Open Graph / Twitter card debuggers** (Facebook Sharing Debugger, LinkedIn Post Inspector, a Twitter card validator), plus a WhatsApp paste, once OG tags exist.
10. **Console and network panel** on first load and after toggling music. Expect zero errors and no 404s (`favicon.ico`, `theme.mp3`).
11. **Link check** of every external URL: the four repos, three live sites, the YouTube demo, GitHub and LinkedIn profiles, the Commons file pages and license links, including the trailing-dot `solguard-ai.` URL.
12. **Audio licence and playback** after adding `theme.mp3`: autoplay-blocked path, first-gesture arming, the fade in a background tab, and a credit line in the footer.
13. **Performance profile** of the hero in the Chrome Performance panel: check that off-screen CSS animations (stars, bulbs, mist) do not keep the main thread or compositor busy after scrolling past the hero.
14. **Print and "Save as PDF" preview.** Section reveals use `gsap.from` with `opacity:0`. Confirm nothing stays hidden if triggers never fire.
