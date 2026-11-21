<div align="center">

# 🌐 LUMIA Frontend — Smart Research Discovery & Archiving Portal

**Editorial Emerald Academic Repository Built with Vue 3, TypeScript, and Vite**

![Vue.js](https://img.shields.io/badge/Vue.js-3-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-3-FFD859?style=for-the-badge&logo=vuedotjs&logoColor=black)

</div>

---

## 📖 Overview

**LUMIA Frontend** is the Vue 3 + TypeScript web interface for the [LUMIA Backend](https://github.com/lowlevelpabi/lumia_retrieval_bert). It provides semantic & IMRAD-section search, a scholarly single-column IMRAD thesis reader with clickable zoomable tables/diagrams, a 3-step PDF upload studio, and a role-based Management Console.

---

## 🆕 Recent Rehab & Fixes (Emerald + Editorial Serif Overhaul)

### UI/UX & Design System
- **Unified Emerald + Editorial Serif Theme** (`src/style.css`):
  - Replaced pitch-black `#000` + neon `#00c853` dark mode with high-contrast **Deep Forest Slate** (`#0b1412` / `#111d1a` / `#eef6f3`) and clean **Archival Paper** light mode (`#f7faf8` / `#ffffff` / `#022c22`) anchored by Emerald (`#10b981`, `#064e3b`, `#ecfdf5`, `#a7f3d0`).
  - Standardized headings and journal reading on `Georgia, 'Lora', serif` and UI controls on `'Source Sans 3'`, fixed previously undefined `--red` / `--red-bg` / `--red-border` variables, and removed decorative glowing blobs and delayed logo animations.
- **Landing & About Pages** (`home_view.vue`, `about_win.vue`):
  - Restored the clear campus view backdrop (`imus_campus_scaled.jpg`) on both Home and About heroes with crisp light/dark gradient scrims.
  - Completely revamped `about_win.vue` with accurate documentation of the local PyMuPDF + MiniLM pipeline, 5-step ingestion flow, and live version changelog.
- **Scholarly IMRAD Reader** (`detail_win.vue`):
  - Added a **`2-Col` / `1-Col`** reader layout toggle (defaulting to **2-column** academic journal layout with `localStorage` persistence), kept figures and captions inline within their body-text column (`max-height: 380px`, click-to-zoom lightbox), and unified `720px` heading/body alignment in `1-Col` mode.
- **Navigation, Universal Footer & Workspace Views** (`comp_nav.vue`, `comp_footer.vue`, `App.vue`, `explore_win.vue`, `up_win.vue`, `manage_win.vue`):
  - Added a direct **Upload** link in the top navbar for signed-in users and unified its scrolled surface with `var(--navbar-bg)` and a `2px` Emerald accent border.
  - Mounted a full-width 3-column institutional footer universally across all non-auth routes (`Brand`, `Archive & Search`, and role-aware `Workspace`).
  - Polished Explore, Upload Studio (fixed sticky topbar clearance under the global navbar), and Management Console (unified Emerald/Deep Forest Slate tokens and modal cards).
  - Clarified search match badges (`High Search Similarity`, `Search Similarity`, `Partial Search Match`) to distinguish query-to-paper similarity from paper-to-paper recommendations, and updated paper card attribution to display `Uploaded by: <name>` plus `Approved by: <approver>` for non-Admin uploads.
- **Publication-Grade IMRAD PDF Export** (`src/services/pdf_export_service.ts`):
  - Rebuilt downloadable PDF generation as a balanced 2-column A4 academic journal sheet with Vite-bundled `Source Sans 3` fonts, Emerald masthead and Abstract box, full `imrad_structured` rendering for all 4 IMRAD chapters (including Introduction figures/subheadings with zero raw `[[SUBHEADING:...]]` tags), direct `JPEG`/`PNG` image embedding, APA hanging-indent References, running headers, and `Page X of Y` footers.

### Functional Fixes
- **Restored `public/` Static Assets**: Populated `public/` (`lumia_logo.png`, `lumia_logo.ico`, `favicon.ico`, `avatar.png`, `imus_campus_scaled.jpg`) so root-relative asset paths load cleanly in Vite dev & production builds.
- **Fixed Login `401` Loop** (`src/services/api.ts`): Restored `Authorization: Bearer <token>` header in `getAuthHeaders()` to match backend OAuth2 JWT auth.
- **Fixed Introduction Rendering** (`detail_win.vue`): Switched Introduction to render backend `imrad_structured` blocks identically to Methodology and Results & Discussion (fixing exposed `[[SUBHEADING:...]]` tags and missing Figure 1 images).
- **Fixed Sticky "Available Sections" Sidebar & Scroll-Spy** (`detail_win.vue`): Changed `.detail-page` from `overflow: hidden` to `overflow-x: clip` so the sidebar glides with scroll, fixed `IntersectionObserver` to track actual section IDs, and added `scroll-margin-top: 88px`.
- **Workspace Cleanup**: Archived unused `home_view_old.vue` into [`for_fut_integ/`](for_fut_integ/INDEX.md) and added `.env` to `.gitignore`.

---

## 📊 Frontend Build & Performance Benchmarks

Measured using `npm run type-check` (`vue-tsc --build`) and `npm run build-only` (`vite build` v7.3.1) before and after route-level code splitting (`src/router/index.ts`) and on-demand dynamic loading of `pdf_export_service.ts`:

| Metric | Before Code-Splitting | After Code-Splitting | Improvement |
|---|---:|---:|---:|
| **Initial JS Entry Chunk (`index.js`)** | 749.13 KB *(243.26 KB gzip)* | **162.12 KB** *(58.22 KB gzip)* | **−78.4% raw / −76.1% gzip** |
| **Initial CSS Chunk (`index.css`)** | 252.19 KB *(39.23 KB gzip)* | **55.43 KB** *(10.38 KB gzip)* | **−78.0% raw / −73.5% gzip** |
| **On-Demand PDF Export Chunk** | Bundled eagerly in `index.js` | **396.03 KB** *(loaded only on Download PDF)* | Zero impact on initial load |
| **Per-Route Chunks** (`explore`, `detail`, `upload`, `manage`) | Bundled eagerly | **13.5–80.9 KB** each *(lazy-loaded)* | Faster First Contentful Paint |
| **Vite Chunk Warnings (`> 500 KB`)** | 1 warning | **0 warnings** | Clean production build (`6.24 s`) |
| **TypeScript Check (`vue-tsc`)** | 0 errors | **0 errors** | Strict type safety |

---

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure local backend URL
echo "VITE_API_BASE_URL=http://localhost:8000/api/v1" > .env

# 3. Start Vite dev server
npm run dev
```

Open **`http://localhost:5173`** (with LUMIA Backend running on `http://127.0.0.1:8000`).

### Build & Type Check

```bash
npm run type-check
npm run build
```
