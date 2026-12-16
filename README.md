# LuxeAuto — Luxury Performance Car Showcase & 3D Configurator

A luxury automotive showcase web application built with **React**, **Vite**, **React Router**, and **Three.js**, featuring an interactive 3D car configurator, vehicle comparison, personal garage/wishlist, automotive journal, and demo concierge/test-drive booking.

**Live Site:** https://kiratpreet21.github.io/Car-Showcase-Website/

---

## Key Features

- **Home & Editorial Showcase:** Full-screen looping hero video carousel, scroll-driven Discover section, curated vehicle collection with search/category filtering, brand story, and Five Pillars of Automotive Luxury.
- **Vehicle Details (`/detail`):** Interactive multi-angle image gallery, performance metrics, technical specifications table, and direct launch into the 3D configurator.
- **Interactive 3D Car Configurator (`/detail#configurator`):**
  - Real-time Three.js WebGL viewer with OrbitControls and HDR studio reflections (`BMW M4.hdr`).
  - Physically based exterior paint customization (`MeshPhysicalMaterial` clearcoat/metallic finishes) applied selectively to body panels.
  - Wheel design and finish customization.
  - Interior color, material, and stitching/trim customization with cabin camera view.
  - Performance packages and accessories with dynamic real-time pricing.
  - Save, reset, and share configurations via URL query parameters.
- **Car Comparison (`/compare`):** Side-by-side specification comparison across selected vehicles.
- **My Garage (`/garage`):** Persistent wishlist, recently viewed vehicles, and saved configurations isolated per account via `localStorage`.
- **Automotive Journal (`/journal` & `/journal/:slug`):** Category-filtered editorial articles with individual article views.
- **Test Drive & Concierge Contact (`/test-drive`, `/contact`):** Validated demo enquiry forms with configuration attachment support.
- **Demo Authentication (`/login`, `/register`, `/profile`):** Frontend demo accounts persisted in `localStorage` (`luxeAutoUsers`, `luxeAutoCurrentUser`).

---

## Tech Stack

- **Frontend:** React 19, Vite 6, React Router DOM 7
- **3D Rendering:** Three.js (`0.150.1`), `GLTFLoader`, `RGBELoader`, `OrbitControls`, `JSZip`
- **Styling:** Custom CSS3 (`src/index.css`)
- **State & Persistence:** React Hooks (`useState`, `useEffect`, `useContext`), Context API (`AuthContext`), `localStorage`, Promise-based mock car service
- **Deployment:** GitHub Actions (`.github/workflows/deploy.yml`) → GitHub Pages

---

## Project Structure

```text
Car-Showcase-Website/
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD workflow
└── luxeauto-react/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   ├── videos/                # Hero & showcase MP4 videos
    │   ├── photos/                # Vehicle photos, stickers, logos, UI imagery
    │   └── model/                 # GLTF/ZIP 3D models & HDR environment map
    └── src/
        ├── components/            # Navbar, HeroCarousel, CarViewer3D, Footer, etc.
        ├── context/               # AuthContext (global auth, wishlist, garage state)
        ├── data/                  # Vehicle catalog, configurator options, journal data
        ├── pages/                 # Home, Detail, Compare, Garage, Journal, Contact, Auth
        ├── services/              # Promise-based car data service
        └── utils/                 # Asset URL helper & storage utilities
```

---

## Getting Started (Local Setup)

1. **Clone the repository**
   ```bash
   git clone https://github.com/kiratpreet21/Car-Showcase-Website.git
   cd Car-Showcase-Website/luxeauto-react
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.

4. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

---

## Team Collaboration Guide

1. Ensure you have accepted the GitHub Collaborator invite and set your GitHub-verified email locally:
   ```bash
   git config user.name "Your Name"
   git config user.email "your-github-email@example.com"
   ```
2. Pull the latest `main` and work on a feature branch:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feature/your-feature
   ```
3. Commit inside `luxeauto-react/`, push your branch, and open a Pull Request to `main`.
4. Do not commit large `.zip` files (`>100 MB`).
