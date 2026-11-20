# LuxeAuto — Supercar Showcase & 3D Interactive Platform (React Migration)

This repository contains the complete, pixel-identical migration of the **LuxeAuto Supercar Showcase** website from static HTML/CSS/Vanilla JavaScript to a modern, reactive single-page application built with **React**, **Vite**, and **Three.js**.

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Installation
```bash
npm install
```

### 3. Development Server
Run the local Vite development server:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

### 4. Production Build & Preview
Create an optimized production build:
```bash
npm run build
```
Preview the production build locally:
```bash
npm run preview
```
The production preview will be available at `http://localhost:4173`.

---

## 🔍 Side-by-Side Reference Comparison

To verify visual and behavioral fidelity against the untouched original site:

1. Create a git worktree of the `main` branch:
   ```bash
   git worktree add ../car-showcase-reference main
   ```
2. Start the reference server on port 8080:
   ```bash
   python3 -m http.server 8080 --directory ../car-showcase-reference
   ```
3. Open `http://localhost:8080` (original static reference) side-by-side with `http://localhost:5173` (React dev) or `http://localhost:4173` (React prod preview).

---

## 🏛 Architecture & Component Mapping

| Original Static Page | React Route | React Page Component | Isolated Scoped Stylesheet | Key Features |
|---|---|---|---|---|
| `index.html` | `/` | `src/pages/Index.jsx` | `src/styles/style.css` (global) | 7s video carousel, hardware-accelerated scroll theme morph (#fff → #000), parallax depth, telemetry quick-view modal, session splash loader |
| `detail.html` | `/detail` | `src/pages/Detail.jsx` | `src/pages/Detail.css` (`.page-detail`, `body.page-detail-body`) | Three.js WebGL 3D showroom, 360° OrbitControls, mesh paint/rim customizer, telemetry counter animation (IntersectionObserver), accordion panels, savedConfig JSON |
| `contact.html` | `/contact` | `src/pages/Contact.jsx` | `src/pages/Contact.css` (`.page-contact`, `body.page-contact-body`) | Concierge inquiry form, regex validation, configurator payload handoff (`?config=...`), showroom hours, Google Maps |
| `login.html` | `/login` | `src/pages/Login.jsx` | `src/styles/Auth.css` (`.page-auth`) | Client-side credential authentication, alert badges, session token persistence |
| `register.html` | `/register` | `src/pages/Register.jsx` | `src/styles/Auth.css` (`.page-auth`) | Registration validation (password min 8 chars, confirm match), duplicate account prevention, auto-login |
| `presentation.html` | `/presentation` | `src/pages/Presentation.jsx` | `src/pages/Presentation.css` (`.page-presentation`, `body.page-presentation-body`) | 9-slide deck, keyboard navigation (Arrow keys, Space, 'F' for fullscreen), touch gestures, presenter notes |

### Legacy URL Redirects
The React Router configuration in `src/App.jsx` cleanly redirects all legacy `.html` endpoints while preserving search query parameters and URL hashes:
- `/index.html` ➔ `/`
- `/detail.html` ➔ `/detail`
- `/contact.html` ➔ `/contact`
- `/login.html` ➔ `/login`
- `/register.html` ➔ `/register`
- `/presentation.html` ➔ `/presentation`

---

## 🎮 3D WebGL Engine (`src/components/ThreeViewer.jsx`)

The interactive 3D showroom is built with **Three.js** (`three@0.150.1`):
- **Lifecycle & Memory Safety**: Scene, camera, renderer, controls, and materials are held strictly in React refs (not React state). On unmount or model change, all geometries, textures, render targets, animation frames, and WebGL contexts are disposed to ensure zero memory leaks.
- **Model Classification Engine**: Intelligently identifies tires, rims, calipers (Brembo), badges (Ferrari prancing horse), and body panels. Rubber tires remain matte (`#121212`) and calipers retain factory finish when exterior paint or wheel colors change.
- **JSZip Fallback Loader**: In addition to loading extracted GLTF/GLB models, it includes an integrated JSZip loader to decompress and mount `.zip` vehicle archives on the fly.
- **Lighting & Post-Processing**: ACESFilmic tone mapping, HDR equirectangular environment mapping (`BMW M4.hdr`), directional key lights, and procedural contact shadows.

---

## 💾 Client-Side State Persistence

Exact schema and storage keys are preserved:
- `localStorage.selectedCar`: Car object carrying active model specs across pages.
- `localStorage.savedConfig`: User configuration state (`color`, `wheel`, `interior`, `options`, `accessories`).
- `localStorage.luxeAutoInquiries`: List of customer concierge inquiries submitted with timestamps.
- `localStorage.luxeAutoUsers`: Registered user accounts with encrypted/stored credentials.
- `localStorage.luxeAutoCurrentUser`: Currently authenticated session.
- `sessionStorage.loaderShown`: Skips the cinematic splash animation on subsequent visits in the same browser session.

---

## 🧪 Verification & Automated Test Suites

Automated Playwright verification test suites are located in `scripts/`:
```bash
# 1. Index verification (scroll theme morph, parallax, carousel, pixel diff)
node scripts/step1_full_verification.cjs

# 2. Detail verification (3D models, JSZip fallback, 5x memory leak check, customizer, pixel diff)
node scripts/verify_detail.cjs

# 3. Contact verification (form validation, config banner, inquiries storage, pixel diff)
node scripts/verify_contact.cjs

# 4. Auth verification (login, register, duplicate prevention, pixel diff)
node scripts/verify_auth.cjs

# 5. Presentation verification (9-slide deck, keyboard/touch navigation, pixel diff)
node scripts/verify_presentation.cjs

# 6. Final verification (Production build preview on port 4173, all routes & redirects, zero 404s)
node scripts/verify_final.cjs
```
