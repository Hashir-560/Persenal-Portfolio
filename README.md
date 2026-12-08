# HASHIR — Personal Portfolio

A personal portfolio website built for **Hashir** (Hyderabad, Pakistan), featuring a luxury **Black & Golden** (`#060607` / `#F0C14B`) primary theme alongside a crisp **B&W** monochrome toggle, subtle analog grain, editorial **Syne** + **Space Grotesk** typography, smooth `motion/react` animations, and an owner-only **Admin Studio** backed by an Express server.

---

## Key Features

- **Dual Theme Switcher (`GOLD` & `B&W`)**: Instant switching between Obsidian Black & 24K Gold and Monochrome B&W, persisted in `localStorage` with synchronized background dots, cursor glow, and media grading.
- **Rotating 3-Title Hero Stage**: Cycles through `01 — MERN STACK DEVELOPER`, `02 — SOFTWARE BUILDER`, and `03 — AI AUTOMATION BUILDER` with manual progress controls and a sequential word-reveal intro statement.
- **Selected Work Carousel**: Interactive horizontal showcase for **Hashir's Portfolio**, **FrameStudio**, and **AI Video Studio**, plus dynamic projects managed from Admin Studio.
- **Owner-Only Admin Studio**: Authenticated Express API (`/api/admin/*`) using `scrypt` password hashing and HMAC-signed Bearer tokens so only the owner can add/edit/remove projects, upload a portrait photo, or update admin email and password, while visitors see a clean read-only portfolio.
- **Interactive Dot Matrix & Custom Cursor**: Dual-layer `<canvas>` dot constellation + click ripples paired with a desktop velocity-reactive cursor (`CustomCursor`) respecting `prefers-reduced-motion`.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide React
- **Backend**: Express 5, Node.js (`tsx` in dev, Vite 8 build in production)

---

## Development & Build

```bash
# Install dependencies
npm install

# Run full-stack development server on port 3000
npm run dev

# Type-check codebase
npm run lint

# Build production bundle & run server
npm run build
npm run start
```
