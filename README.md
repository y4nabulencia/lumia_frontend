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
  - Replaced cramped 2-column justified text with a single `68ch` editorial reading column (`line-height: 1.8`, left-aligned) and full-width zoomable figures/tables.

### Functional Fixes
- **Restored `public/` Static Assets**: Populated `public/` (`lumia_logo.png`, `lumia_logo.ico`, `favicon.ico`, `avatar.png`, `imus_campus_scaled.jpg`) so root-relative asset paths load cleanly in Vite dev & production builds.
- **Fixed Login `401` Loop** (`src/services/api.ts`): Restored `Authorization: Bearer <token>` header in `getAuthHeaders()` to match backend OAuth2 JWT auth.
- **Fixed Introduction Rendering** (`detail_win.vue`): Switched Introduction to render backend `imrad_structured` blocks identically to Methodology and Results & Discussion (fixing exposed `[[SUBHEADING:...]]` tags and missing Figure 1 images).
- **Fixed Sticky "Available Sections" Sidebar & Scroll-Spy** (`detail_win.vue`): Changed `.detail-page` from `overflow: hidden` to `overflow-x: clip` so the sidebar glides with scroll, fixed `IntersectionObserver` to track actual section IDs, and added `scroll-margin-top: 88px`.
- **Workspace Cleanup**: Archived unused `home_view_old.vue` into [`for_fut_integ/`](for_fut_integ/INDEX.md) and added `.env` to `.gitignore`.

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
