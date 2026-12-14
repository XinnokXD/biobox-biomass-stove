# BIOBOX — Upcycled Biomass Gasifier Stove (3D Exploded View)

Interactive multi-page product presentation website built for a **Social Enterprise** project, showcasing an upcycled dual-chamber biomass gasifier stove crafted from a square tin can and a perforated cylindrical paint can.

## Features

- **Interactive 3D Exploded View (Three.js)** — 360° orbit & zoom, smooth vertical exploded-view slider, cutaway cross-section mode, real-time flame & secondary-air gasification flow simulation, 3-step assembly animation, and clickable part inspector.
- **4 Dedicated Presentation Pages**:
  1. **Home (`index.html`)** — Hero with live 3D preview, key metrics, problem statement, and real working prototype gallery.
  2. **3D Exploded View (`exploded.html`)** — Full-screen interactive 3D engineering studio.
  3. **Social Enterprise (`impact.html`)** — Interactive Savings & Carbon Impact Calculator, Social Business Model Canvas, and UN SDGs alignment.
  4. **Pre-order & Team (`order.html`)** — Product tiers (Ready-to-Use, DIY Kit, Buy 1 Give 1), demo pre-order form, and editable team grid.
- **Bilingual (TH / EN)** — One-click Thai/English language switcher persisted in `localStorage`.

## Customize Brand & Team Names

Edit `src/js/i18n.js` to change the brand name, pricing, or team member names & roles.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
