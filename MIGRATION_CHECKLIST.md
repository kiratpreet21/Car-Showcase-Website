# LuxeAuto Website Migration Checklist: HTML/CSS/JS to React

Comprehensive audit of the LuxeAuto codebase prior to React migration.

---

## 1. Project Inventory & Status

| Item | Details | Status |
|------|---------|--------|
| **Repository** | https://github.com/kiratpreet21/Car-Showcase-Website.git | Cloned |
| **Git Branch** | `react-migration` | Active & Verified |
| **Target Stack** | Vite + React (SPA), React Router v6, Three.js | Fully Migrated & Verified |
| **Original Code**| Archived in `/_original` (read-only reference) | Phase 2 Completed |

### 3D Assets Extraction Audit
- `BMW M4/`: Fully extracted (`scene.gltf`, `scene.bin`, `textures/`, `license.txt`).
- `2020_ferrari_812_gts/`: Fully extracted (`scene.gltf`, `scene.bin`, `textures/`, `license.txt`).
- `BMW M4.hdr`: Environment map present in root.
- **IMPORTANT NOTICE on McLaren 3D Folder**:
  - The McLaren 3D model folder `mclaren_p1__www.vecarz.com` is **NOT** pre-extracted in the root; it only exists inside `mclaren_p1__www.vecarz.com.zip` (referenced by `extract-mclaren-3d.bat`).
  - `detail.html` contains built-in JSZip fallback logic that can fetch and parse `mclaren_p1__www.vecarz.com.zip` at runtime, but having the extracted folder `public/mclaren_p1__www.vecarz.com/` provides instant 60fps loading without client-side decompression overhead.
  - `Ferrari 812`: `extract-ferrari-3d.bat` targets `Ferrari 812`, while root has `2020_ferrari_812_gts`. `detail.html` checks both paths.

---

## 2. Pages & Sections Breakdown

### Page 1: `index.html` (Landing / Showcase)
- **Sections**:
  1. **Loading Screen**: `.loader-container` with dark badge logo `car_logo_dark_badge.svg` and animated spinning circle (`.loader-circle`). Controlled by `sessionStorage.getItem('loaderShown')`.
  2. **Cinematic Navbar**: Fixed top navbar (`.cinematic-nav`), brand logo (`car_logo.svg` + "LUXEAUTO"), responsive checkbox toggle (`#menu-toggle-cb` / `.menu-icon`), navigation links (`#home`, `#featured`, `#about`, `#contact`), authentication buttons ("Sign In" -> `login.html`, "Register" -> `register.html`).
  3. **Hero Carousel**: Fullscreen video hero (`#home`) with 5 slides (`Landing 1.mp4` through `Landing 5.mp4`), dark vignette overlay, centered typography and CTA buttons ("Explore Collection", "Learn More"), slide indicator pills (`.hero-indicators`).
  4. **Discover Section**: Porsche-style crisp white layout (`#discover`, `data-theme="light"`). Headline ("Your LuxeAuto journey starts now."), 3 feature cards (Taycan Cross Turismo with `red ferrari.avif`, 911 GT3 with Unsplash image, Panamera 4 with Unsplash image), legal fineprint.
  5. **Featured Collection**: Dark showroom section (`#featured`). 4 luxury performance vehicles in a responsive 2x2 grid (`.car-grid`):
     - BMW M4 Competition (bg `download.jpg`, hover video `BMW.mp4`)
     - Ferrari 812 Superfast (bg `red ferrari.avif`, hover video `911.mp4`)
     - McLaren 570S (bg `Lambo.jpeg`, hover video `Lambo.mp4`)
     - BMW M8 Competition (bg `BMW Black.jpg`, hover video `BMW Black.mp4`)
  6. **Car Detail Modal**: `#carModal` modal overlay displaying full vehicle telemetry (image, title, badges for Year/Fuel/Drive/Trans, acceleration, power, top speed, fuel consumption) and action links ("Explore in Detail" -> `detail.html`, "Configure" -> `detail.html#configurator`).
  7. **About Section**: Full-screen cinematic section (`#about`) with background `peter-broomfield-m3m-lnR90uM-unsplash.jpg`, gradient overlay, headline ("Driven by Passion. Built for Performance."), paragraph, and 3-column stats counter (500+ Premium Cars, 200+ Brands, 1000+ Customers).
  8. **Contact & Footer Section**: Assistance banner with CTA buttons ("Call Us", "Email Us", "Visit Showroom"), 4-column footer (Brand info, Quick Links, Featured Cars, Contact Details), copyright bar with social links (Instagram, Twitter, LinkedIn).
- **CSS Selectors Used in `style.css`**:
  - Global base & typography (`:root`, `html`, `body`, `.cinematic-body`)
  - Loader (`.loader-container`, `.loader`, `.loader-logo`, `.loader-circle`, `.loaded`, `.loader-skip`)
  - Navigation (`.cinematic-nav`, `.nav-content`, `.brand-logo`, `.menu-checkbox`, `.menu-icon`, `.cinematic-nav-links`, `.cinematic-nav-auth`)
  - Hero carousel (`.hero-carousel-section`, `.hero-slide`, `.hero-video`, `.video-overlay`, `.hero-indicators`, `.indicator`)
  - Discover section (`.discover-section`, `.discover-container`, `.discover-headline`, `.discover-grid`, `.discover-card`, `.discover-card-img`, `.discover-btn-arrow`, `.discover-fineprint`)
  - Featured grid & cards (`.featured`, `.car-grid`, `.car-row`, `.car-card`, `.premium-card`, `.premium-card-bg`, `.premium-card-video`, `.premium-card-overlay`, `.premium-tag`, `.premium-btn-arrow`, `.explore-text`)
  - Car detail modal (`.car-modal-overlay`, `.car-modal`, `.car-modal-close`, `.car-modal-img-wrap`, `.car-modal-body`, `.car-modal-tags`, `.car-modal-specs`, `.car-modal-actions`)
  - About & stats (`.cinematic-section`, `.bg-video`, `.content-wrapper`, `.stats-row`, `.stat-item`)
  - Contact & footer (`.contact`, `.contact-container`, `.btn-contact`, `.footer`, `.footer-container`, `.footer-brand`, `.footer-col`, `.footer-bottom`, `.social-links`)
  - Scroll & animations (`.reveal-item`, `.is-visible`, `body.theme-light`)

---

### Page 2: `detail.html` (Explore in Detail & 3D Configurator)
- **Sections**:
  1. **Navbar**: Fixed dark navbar with logo `LUXEAUTO LOGO.png`, links, auth.
  2. **Hero Detail Section**: `#hero-detail` with "Back to Collection" button (`.btn-back-link`), vehicle title `#carTitle`, hero image `#mainImage` (sticker with `mix-blend-mode: multiply`), action buttons ("Change model variant", "Configure"), consumption legal disclaimer.
  3. **Telemetry Stats Section**: `.stats-section` with 3 numerical stat blocks (0-100 km/h acceleration, power in kW and PS, top speed in km/h) animated by `requestAnimationFrame` + `IntersectionObserver`, "View all technical details" button, and secondary sticker image `#secondaryImage`.
  4. **Configurator Section**: `#configurator` with sticky top header (car name, starting price, reset button, share URL button).
  5. **3D Interactive Viewer**: Left canvas container (`#canvas-container`) rendering WebGL 3D model with Three.js, studio lighting, contact shadow, HDR environment (`BMW M4.hdr`), loading badge `#loading3D`, and live selection status strip (`#liveSelectionStrip`) showing active paint color chip, wheel name, and drag-to-rotate hint.
  6. **Configuration Sidebar**: Right side accordion panels:
     - *Exterior Colour*: Categorized into Shades (White, Black, Silver, Grey), Premium (Red, Blue, Yellow, Green), Exclusive (Miami Blue, Lava Orange, Chalk, Amethyst).
     - *Wheels*: 20" Sport Alloy (Silver), 21" RS Design (Gloss Black), 21" Exclusive (Satin Bronze).
     - *Interior*: Black Merino Leather, Fiona Red / Black, Tartufo Full Merino, Silverstone / Black.
     - *Features & Options*: Performance Package, Technology Package, Premium 3D Sound.
     - *Accessories*: Indoor Car Cover, All-Weather Floor Mats, Battery Maintainer.
  7. **Live Price Summary & Actions**: Summary table updating Base Price, Exterior, Wheels, Interior, Options, Accessories, and Total Price. Buttons for "Save Configuration" (saves to `localStorage`) and "Request This Configuration" (opens modal).
  8. **Configuration Summary Modal**: `#summaryModal` itemizing options and total, with "Keep Editing" and "Confirm & Request" (redirects to `contact.html?config=...`).
- **CSS Selectors**:
  - Global reset & navbar from `style.css`.
  - Extensive embedded `<style>` block (690 lines) covering `.hero-detail`, `.stats-section`, `.stat-value`, `.config-section`, `.config-header-sticky`, `.config-container`, `.config-viewer`, `.config-sidebar`, `.config-panel`, `.panel-header`, `.panel-body`, `.color-options`, `.color-btn-wrapper`, `.opt-list`, `.opt-item`, `.opt-item-cb`, `.config-summary-panel`, `.summary-modal-overlay`, `.summary-modal-content`, `.btn-build`.

---

### Page 3: `contact.html` (Concierge & Showroom)
- **Sections**:
  1. **Navbar**: Fixed dark navbar with auth state update (`luxeAutoCurrentUser`).
  2. **Hero**: `.contact-hero` with eyebrow ("LuxeAuto Concierge"), title ("Get In Touch"), description.
  3. **Config Banner**: `#configBanner` alert banner automatically displayed when arriving from configurator (`?config=...`), listing total configured price.
  4. **Contact Form**: `.contact-form-panel` with inputs for Full Name, Email, Phone, Subject (auto-selects 'configuration' if config param present), Message, hidden config payload, and submit button. Shows `#formSuccess` alert on submission.
  5. **Showroom Info**: Address (Beverly Hills), phone link, email link, showroom operating hours table, Google Maps placeholder link.
  6. **Footer**: Simple copyright bar with "Back to Home" link.
- **CSS Selectors**:
  - Global reset and navbar from `style.css`.
  - Embedded `<style>` block (295 lines) for `.contact-page`, `.contact-hero`, `.config-banner`, `.contact-grid`, `.panel-title`, `.contact-form`, `.form-group`, `.field-error`, `.btn-submit`, `.form-success`, `.contact-info-list`, `.info-icon`, `.hours-table`, `.map-placeholder`, `.contact-footer`.

---

### Page 4: `login.html` (Sign In)
- **Sections**:
  1. **Navbar**: Standard cinematic navbar.
  2. **Auth Form Container**: Centered card (`.auth-page`, `.auth-wrapper`) with title "Welcome Back", error alert `#formError`, success alert `#formSuccess`, Email field, Password field with "Forgot password?" link, Sign In button, footer link to `register.html`.
- **CSS Selectors**:
  - `style.css` auth classes (`.auth-page`, `.auth-wrapper`, `.auth-header`, `.auth-form`, `.form-group`, `.btn`, `.btn-primary`, `.form-footer`).
  - Embedded `<style>` block for `.field-error`, `.input-error`, `.form-alert`, `.btn-full`, `.forgot-link`.

---

### Page 5: `register.html` (Sign Up)
- **Sections**:
  1. **Navbar**: Standard cinematic navbar.
  2. **Auth Form Container**: Centered card (`.auth-page`, `.auth-wrapper`) with title "Join the Elite", alerts, Full Name, Email, Phone, Password, Confirm Password, Register button, footer link to `login.html`.
- **CSS Selectors**:
  - `style.css` auth classes.
  - Embedded `<style>` block for `.field-error`, `.input-error`, `.form-alert`, `.btn-full`, `.password-hint`.

---

### Page 6: `presentation.html` (Architecture & Feature Deck)
- **Sections**:
  1. Fullscreen interactive presentation deck (`#deck`) with 9 slides covering:
     - Slide 1: LuxeAuto Title & Architecture Overview
     - Slide 2: Asynchronous Vehicle Telemetry Pipeline (Promises)
     - Slide 3: Interactive 3D WebGL Showroom (Three.js & Zip Engine)
     - Slide 4: Real-Time Dynamic 3D Vehicle Customizer
     - Slide 5: High-Performance Scroll Observers & GPU Theme Morphing
     - Slide 6: Real-Time Vehicle Configurator & Invoice Calculator
     - Slide 7: Form Validation & Client-Side Authentication
     - Slide 8: Technical Summary Matrix
     - Slide 9: Conclusion & Q&A
  2. Slide navigation bar (`#bar`) with Previous, Next, Slide Counter (`#ctr`), Progress bar (`#prog`).
  3. Interactive presenter notes `<details class="presenter-notes">` on each slide.
- **CSS Selectors**:
  - Self-contained `<style>` block (373 lines) with CSS variables (`--bg`, `--card`, `--red`, `--hd`, `--tx`, `--code-bg`, etc.), `.slide`, `.split-view`, `.card`, `.code-box`, `.ui-mockup`, `.pipeline`, `.tech-table`, `#bar`.

---

## 3. Interactive Features & State Logic

| Feature | Original Implementation | React Replacement Architecture |
|---------|-------------------------|--------------------------------|
| **Cinematic Loader** | Checks `sessionStorage.getItem('loaderShown')`; adds `.loaded` after 2000ms timeout | `useState(false)` + `useEffect` checking `sessionStorage`, conditional class |
| **Navbar Hamburger** | Pure CSS checkbox hack (`#menu-toggle-cb` + `label.menu-icon`) | Can keep checkbox or use `useState(menuOpen)` preserving exact CSS classes |
| **Auth State in Nav** | Reads `localStorage.getItem('luxeAutoCurrentUser')`; swaps Sign In / Register buttons | Context / Hook / `useState` listening to storage, updating nav labels |
| **Hero Carousel** | Vanilla JS `goToSlide(index)`, `setTimeout(7000)`, `slide.classList.add('active')`, `video.play()` / `video.pause()` | React `useState(currentSlide)` + `useEffect` timer (7s); refs to control `<video>` play/pause |
| **Hero Video Viewport Pause** | `IntersectionObserver` observing `#home`, pausing video when offscreen | `useEffect` with `IntersectionObserver` on hero ref, cleanup observer |
| **Scroll Theme & Parallax** | Window scroll listener throttled with `requestAnimationFrame`, toggles `body.theme-light`, interpolates rgb color morphing and translateY transforms | `useEffect` scroll handler with `requestAnimationFrame`, updating CSS variables or ref style properties directly for 60fps performance |
| **Scroll Reveal Items** | `IntersectionObserver` observing `.car-card`, `.section-header`, etc., adding `.is-visible` | `useEffect` with `IntersectionObserver` targeting reveal elements |
| **Car Card Hover Video** | Card `mouseenter` -> `video.play()`, `mouseleave` -> `video.pause()` | React `onMouseEnter` / `onMouseLeave` on card calling `videoRef.current.play()` / `.pause()` |
| **Car Modal Open / Telemetry** | Promise-based `loadCarTelemetryAsync(el)` reading `data-*` attributes, saves `selectedCar` to `localStorage`, opens `#carModal` | Card click sets `selectedCar` state, persists to `localStorage`, opens React modal component |
| **Detail Page Initialization** | Reads `localStorage.getItem('selectedCar')` on DOM ready; fallback to BMW M4 | `useEffect` reading `localStorage`, initializes state with fallback |
| **Stat Number Counters** | `IntersectionObserver` on `.stats-section` triggers `requestAnimationFrame` ease-out count animation from 0 to target | `useEffect` with `IntersectionObserver` + `requestAnimationFrame` counter hook |
| **Image Extension Fallback** | `tryNextExtension(img)` iterating extensions (`.avif`, `.png`, `.jpg`, `.jpeg`, `.webp`) and underscore replacements | `onError` handler on `<img>` component cycling through extensions |
| **3D Three.js Showroom** | Standalone Three.js scene, camera, renderer, OrbitControls, RGBELoader (`BMW M4.hdr`), GLTFLoader with DRACOLoader, contact shadow mesh | React `ThreeViewer` component with `canvasRef`, all scene setup inside `useEffect`, full cleanup (`renderer.dispose()`, geometries, textures, listeners) on unmount |
| **3D Paint Customizer** | `update3DCarColor(hex)` updates `masterBodyPaintMat` (`MeshPhysicalMaterial`) preset based on selected color | Function exposed via ref or triggered by `useEffect([color])` updating materials |
| **3D Wheel Customizer** | `update3DWheelColor(hex)` updates `masterRimMat` (`MeshStandardMaterial`) while strictly protecting tires, brakes, badges | Triggered by `useEffect([wheel])` updating rim materials |
| **Configurator Accordions** | Header click toggles `display: block/none` and `.is-open` class | React `useState` tracking open panel IDs |
| **Configurator State & Price** | State object `{ color, wheel, interior, options, accessories }`, computes price, syncs with URL params | React `useState(configState)` with `useSearchParams` synchronization |
| **Save / Share / Request Config** | `localStorage.setItem('savedConfig')`, `navigator.clipboard.writeText(shareUrl)`, summary modal redirecting to `contact.html?config=...` | React handlers using `localStorage`, clipboard API, and `navigate('/contact?config=...')` |
| **Contact Form & Banner** | Reads `?config=` from URL, validates inputs, pushes to `localStorage.luxeAutoInquiries`, shows success state | React state form, reads query via `useSearchParams`, validates, writes to storage |
| **Login Logic** | Checks against `localStorage.luxeAutoUsers`, sets `luxeAutoCurrentUser`, shows feedback, redirects to `index.html` | React form state, storage verification, feedback state, `useNavigate()` |
| **Register Logic** | Validates >= 8 chars, matching passwords, duplicate email check, pushes to `luxeAutoUsers`, auto-login, redirects | React form state, storage verification, feedback state, `useNavigate()` |
| **Presentation Deck** | Slides array `S`, `go(n)` index update, Arrow/Space/Touch listeners, fullscreen API | React `Presentation` component with `useState(slideIndex)`, keydown and touch handlers |

---

## 4. External Dependencies & CDN Audit

| Dependency | CDN Source in Legacy Site | Migration Strategy for React |
|------------|---------------------------|------------------------------|
| **Google Fonts** | `https://fonts.googleapis.com/css2?family=Inter:...&family=Montserrat:...` | Keep `<link>` in `index.html` or `@import` in `style.css` (identical) |
| **Three.js** | `https://unpkg.com/three@0.150.1/build/three.module.js` (v0.150.1) | Install `three@0.150.1` as npm package |
| **Three.js Addons** | `GLTFLoader`, `DRACOLoader`, `RGBELoader`, `OrbitControls`, `OBJLoader`, `MTLLoader` from `three/addons/` | Import from `three/examples/jsm/...` (included in npm `three`) |
| **Draco Decoders** | `https://www.gstatic.com/draco/versioned/decoders/1.5.6/` | Keep Draco decoder URL or bundle decoders |
| **JSZip** | `https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js` (v3.10.1) | Install `jszip@^3.10.1` as npm package |
| **Unsplash Images** | External image URLs in Discover cards and `style.css` | Keep exact remote URLs |

---

## 5. Complete Asset Inventory

### Videos (All moved to `/public/`)
- `/Landing 1.mp4` (Hero Slide 1)
- `/Landing 2.mp4` (Hero Slide 2)
- `/Landing 3.mp4` (Hero Slide 3)
- `/Landing 4.mp4` (Hero Slide 4)
- `/Landing 5.mp4` (Hero Slide 5)
- `/BMW.mp4` (M4 card hover video)
- `/911.mp4` (812 Superfast card hover video)
- `/Lambo.mp4` (McLaren 570S card hover video)
- `/BMW Black.mp4` (M8 card hover video)
- `/13171246_1920_1080_60fps.mp4`
- `/yellow card 2 video.mp4`

### Images, Stickers & SVGs (All moved to `/public/`)
- `/car_logo.svg` (Brand icon, Favicon)
- `/car_logo_dark_badge.svg` (Loader screen badge)
- `/LUXEAUTO LOGO.png` (Detail page navbar logo)
- `/download.jpg` (BMW M4 card image)
- `/red ferrari.avif` (Ferrari 812 card image & Discover card 1)
- `/Lambo.jpeg` (McLaren 570S card image)
- `/BMW Black.jpg` (BMW M8 card image)
- `/peter-broomfield-m3m-lnR90uM-unsplash.jpg` (About section background)
- `/yellow card 2.webp`
- `/BMW sticker 1.png` (M4 hero sticker)
- `/BMW sticker 2.png` (M4 stats sticker)
- `/Ferrari sticker 1.jpg` (812 hero sticker)
- `/Ferrari sticker 2.webp` (812 stats sticker)
- `/Ferrari sticker 12.png`
- `/Ferrari sticker 13.png`
- `/McLaren sticker 1.png` (570S hero sticker)
- `/McLaren sticker 2.png` (570S stats sticker)

### 3D Model Folders, HDR & Archives
- `/BMW M4.hdr` (Equirectangular environment map)
- `/BMW M4/` (`scene.gltf`, `scene.bin`, `textures/*`, `license.txt`)
- `/2020_ferrari_812_gts/` (`scene.gltf`, `scene.bin`, `textures/*`, `license.txt`)
- `/mclaren_p1__www.vecarz.com.zip` (Preserved in root / public)
- `/2020_ferrari_812_gts.zip` (Preserved in root / public)
- `/2025_bmw_m4_competition.zip` (Preserved in root / public)

---

## 6. Hard-coded Data Extraction Plan (`src/data/`)

1. **`src/data/carsData.js`**:
   - Array of the 4 featured cars with complete telemetry attributes (id, name, title, img, video, stickers, defaultColor, year, fuel, drive, trans, accel, accelLabel, power, powerLabel, speed, consumption, startingPrice).
2. **`src/data/discoverCardsData.js`**:
   - The 3 Porsche-style discover cards (title, img, objectPosition, link).
3. **`src/data/heroSlidesData.js`**:
   - The 5 hero slides with video paths and preload strategies.
4. **`src/data/configuratorData.js`**:
   - `CONFIG_DB` object (exterior categories & colors, wheel options, interior options, features & options, accessories, views).
5. **`src/data/presentationSlidesData.js`**:
   - The 9 technical slides with kickers, titles, presenter notes, and visual mockup / code snippets.

---

## 7. Responsive Breakpoints & UI States

### Breakpoints
- `1440px`: Max container constraints, large desktop typography.
- `1280px`: Desktop layouts, car card grid spacing.
- `1024px`: Tablet landscape, discover grid adjustments, configurator layout split.
- `900px`: Contact grid collapses to single column; presentation split-view collapses to single column.
- `768px`: Tablet portrait / mobile navigation switch (`.cinematic-nav-links` hidden behind hamburger `.menu-icon`), stats row wraps, footer columns stack.
- `560px` / `500px`: Mobile phones, car grid stacks to 1 column, form row stacks to 1 column, modal padding reduces.

### Hover, Active & Transition States
- Buttons: `.btn-discover`, `.btn-action`, `.btn-submit`, `.btn-build` have hover background darkening, translateY(-2px), and box-shadow glows.
- Car Cards: `.premium-card` hover triggers video autoplay, slight image zoom, and border glow.
- Explore Arrow: `.premium-btn-arrow` transitions arrow svg and displays "Explore" text.
- Modal: `.car-modal-overlay.active`, `.summary-modal-overlay` with backdrop blur and fade-in.
- Color Swatches: `.color-btn-wrapper.active` with ring border; `.opt-item.active` with border highlight and checkmarks.
- Accordion Panels: `.panel-header.is-open` rotates chevron arrow 180deg.
- Nav Theme: Smooth transition between dark mode and `.theme-light` based on scroll position.

---

## 8. CSS Collisions & URL Audit

### `style.css` URL Audit
- Line 1: `@import url('https://fonts.googleapis.com/...');` (Remote Google Fonts CDN - kept untouched).
- Line 374: `background-image: url('https://images.unsplash.com/...');` (Remote Unsplash CDN - kept untouched).
- **Result**: No relative `url()` paths existed in `style.css`. All other asset paths throughout the site were referenced via HTML element attributes or JS strings, all of which now point to absolute public paths (e.g. `/Landing 1.mp4`, `/BMW.mp4`, `/car_logo.svg`).

### CSS Selector Collisions & Page Scoping Plan
1. **Detail Page (`_original/detail.html`)**:
   - `body`: Targets white background `#ffffff` and black text `#000000` (collides with `style.css` dark body).
     *Resolution*: Applied via `page-detail` container wrapper and `page-detail-body` class added to `body` on mount and removed on cleanup.
   - Generic tag/class rules: `.hero-detail`, `.action-buttons`, `.btn-action`, `.btn-black`, `.btn-grey`, `.stats-section`, `.stats-left`, `.stat-block`, `.stat-value`, `.stat-unit`, `.stat-label`, `.stats-right`, `.btn-view-details`, `.config-section`, `.config-header-sticky`, `.config-subtitle`, `.config-header-links`, `.config-container`, `.config-viewer`, `.config-main-img`, `.config-thumbnails`, `.config-thumb`, `.config-sidebar`, `.config-panel`, `.panel-header`, `.panel-arrow`, `.panel-body`, `.color-options`, `.color-btn-wrapper`, `.color-btn`, `.color-name`, `.opt-list`, `.opt-item`, `.opt-item-cb`, `.opt-color-swatch`, `.opt-details`, `.opt-name`, `.opt-desc`, `.opt-price`, `.custom-checkbox`, `.config-summary-panel`, `.summary-row`, `.btn-build`, `.btn-secondary`, `.config-footer`, `.summary-modal-overlay`, `.summary-modal-content`, `.summary-modal-close`.
     *Resolution*: All scoped under `.page-detail`.
2. **Contact Page (`_original/contact.html`)**:
   - `body`: Targets black background `#000` and white text `#fff`.
     *Resolution*: Scoped under `.page-contact`.
   - Form & grid: `.contact-page`, `.contact-hero`, `.eyebrow`, `.config-banner`, `.contact-grid`, `.panel-title`, `.contact-form`, `.form-row`, `.form-group`, `.field-error`, `.btn-submit`, `.form-success`, `.contact-info-list`, `.contact-info-item`, `.info-icon`, `.info-text`, `.hours-table`, `.day`, `.time`, `.map-placeholder`, `.contact-footer`.
     *Resolution*: Scoped under `.page-contact`.
3. **Auth Pages (`login.html` & `register.html`)**:
   - Form helpers: `.field-error`, `.form-group input.input-error`, `.form-alert`, `.form-alert.error`, `.form-alert.success`, `.btn-full`, `.forgot-link`, `.password-hint`.
     *Resolution*: Consolidated into shared `Auth.css` scoped under `.auth-page`.
4. **Presentation Deck (`_original/presentation.html`)**:
   - `:root`: Redefines custom variables (`--bg`, `--card`, `--card-hover`, `--bd`, `--red`, `--red-soft`, `--hd`, `--tx`, `--tx-bright`, `--code-bg`, `--code-bd`, `--green`, `--blue`, `--yellow`, `--purple`).
   - `*`: Global reset `box-sizing: border-box; margin: 0; padding: 0;`.
   - `html, body`: Sets `height: 100%`, `overflow: hidden`, and Apple system font stack.
   - `h2`, `h2::after`: Global h2 styles and red underline.
   - Generic classes: `.card`, `.badge`, `.grid`, `.grid-3`, `.pill`, `.tag`, `.big`, `.sub`, `.pipeline`, `.code-box`, `.step-pill`, `.dot`.
     *Resolution*: Scoped under `.page-presentation`, variables scoped to `.page-presentation`, and body overflow toggled in `useEffect`.

---

## 9. Migration Progress & Verification

- [x] **Phase 1: Audit & Discovery** (Completed)
- [x] **Phase 2: Setup**
  - [x] Untouched reference worktree created at `../car-showcase-reference`
  - [x] Assets moved to `/public/` (`git mv`)
  - [x] Original HTML and server scripts moved to `/_original/`
  - [x] McLaren 3D model archive extracted into `/public/mclaren_p1__www.vecarz.com/`
  - [x] Vite + React project initialized with React Router v6, Three.js 0.150.1, JSZip 3.10.1
  - [x] `style.css` imported globally
- [x] **Phase 3: Index Page Migration**
  - [x] Route `/` mapped to `Index.jsx`
  - [x] Redirects `/index.html` -> `/`
  - [x] `Navbar`, `Loader`, `CarCard`, `DiscoverCard`, `CarDetailModal`, `Footer` components
  - [x] Data arrays extracted (`carsData.js`, `discoverCardsData.js`, `heroSlidesData.js`)
  - [x] Scroll theme morphing and parallax exit/entrance with `requestAnimationFrame` refs
  - [x] 7s Hero video carousel with preload-next and viewport observer
  - [x] Card video preview on hover (mouseenter/mouseleave)
  - [x] Telemetry promise & modal integration (`localStorage.selectedCar`)
  - [x] Verification against reference worktree (Playwright screenshots & functional tests)
- [ ] **Phase 3: Detail Page Migration** (Next)
- [ ] **Phase 3: Contact Page Migration**
- [ ] **Phase 3: Login & Register Pages Migration**
- [ ] **Phase 3: Presentation Page Migration**

