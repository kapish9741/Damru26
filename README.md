# 🪘 Damru '26 — The Royal Cultural Extravaganza

> **"पधारो सा"** — An interactive, high-performance web experience celebrating the royal heritage, vibrant puppet theatre (_Kathputli_), folk music, and rich traditions of Rajasthan for **Damru '26**.

[![Turborepo](https://img.shields.io/badge/monorepo-Turborepo-ef4444?style=flat&logo=turborepo)](https://turbo.build)
[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?style=flat&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.2-61dafb?style=flat&logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat&logo=tailwindcss)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-blue?style=flat&logo=typescript)](https://www.typescriptlang.org)
[![pnpm](https://img.shields.io/badge/pnpm-11.25-orange?style=flat&logo=pnpm)](https://pnpm.io)

---

## ✨ Features & Highlights

- 🎭 **WebGL Velvet Curtain Simulation**:
  - Custom GLSL vertex and fragment shaders integrated via [Curtains.js](https://www.curtainsjs.com/).
  - Realistic fabric pleating, cloth folding, wave displacement with constant-phase wave equations to eliminate jitter, and velvet luster highlighting.
  - Synchronized opening choreography transitioning into subtle idle fabric breathing.

- 🪆 **3D Rajasthani Puppet Theatre (_Kathputli_)**:
  - Male drummers and female dancers brought to life with 3D perspective transforms, rhythmic sways, and ground contact shadows cast onto the royal palace stage floor.
  - Fluid spring animations built with [Framer Motion](https://www.framer.com/motion/).

- ⏳ **Live Royal Countdown**:
  - Live timer ticking down to **November 27, 2026, 10:00 AM IST** (27th of November 2026).
  - Powered by [@number-flow/react](https://number-flow.barvian.me/) for seamless digit morphing animations.

- 👑 **Authentic Visual Identity**:
  - Inspired by Rajasthani palace architecture, deep royal crimson (`#140505`, `#5a0808`), and shimmering gold hues (`#d4af37`, `#f5d77f`).
  - Traditional Devanagari typography with Google Font **Yatra One**.
  - Fully responsive across mobile, tablet, and desktop viewports.

---

## 🏗️ Repository Architecture

This project is organized as a high-efficiency monorepo powered by **Turborepo** and **pnpm workspaces**:

```text
damru26/
├── apps/
│   ├── web/                    # Main Damru '26 Next.js 16 application
│   │   ├── app/                # Next.js App Router (layout, globals, font imports)
│   │   ├── components/
│   │   │   ├── fest/           # FestHero, Curtain (WebGL), Puppet, Countdown
│   │   │   └── ui/             # Reusable UI primitives (countdown number flow, badges)
│   │   └── public/assets/      # High-res stage assets, puppets, textures, and logos
│   └── docs/                   # Documentation application
├── packages/
│   ├── ui/                     # Shared React component library (@repo/ui)
│   ├── eslint-config/          # Shared ESLint configuration (@repo/eslint-config)
│   └── typescript-config/      # Shared tsconfig bases (@repo/typescript-config)
├── turbo.json                  # Turborepo task pipeline configuration
├── pnpm-workspace.yaml         # Workspace package definitions
└── package.json                # Monorepo root configuration
```

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **UI Library**: [React 19](https://react.dev/)
- **Graphics & Shaders**: [Curtains.js 8](https://www.curtainsjs.com/) + Custom WebGL GLSL shaders
- **Animation**: [Framer Motion 13](https://www.framer.com/motion/) & [@number-flow/react](https://number-flow.barvian.me/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) + PostCSS
- **Monorepo Manager**: [Turborepo](https://turbo.build/repo)
- **Package Manager**: [pnpm](https://pnpm.io/) (`>= 11.25.0`)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (`>= 7.0.2`)
- **Runtime**: [Node.js](https://nodejs.org/) (`>= 22.0.0`)

---

## 🚀 Getting Started

### Prerequisites

Ensure you have installed:

- **Node.js** `>= 22.0.0`
- **pnpm** `>= 11.25.0` (Install via `corepack enable` or `npm install -g pnpm`)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/kapish9741/Damru26.git
cd Damru26
pnpm install
```

### 2. Start the Development Server

Run all applications concurrently:

```bash
pnpm dev
```

To run only the main `web` application:

```bash
pnpm --filter web dev
```

The site will be accessible at:

- **Web App**: [http://localhost:3000](http://localhost:3000)
- **Docs**: [http://localhost:3001](http://localhost:3001)

---

## 📜 Available Scripts

From the repository root:

| Command                   | Action                                                           |
| ------------------------- | ---------------------------------------------------------------- |
| `pnpm dev`                | Starts dev servers across all workspaces with hot reloading      |
| `pnpm build`              | Compiles production builds for all apps & packages via Turborepo |
| `pnpm lint`               | Runs ESLint across all projects                                  |
| `pnpm check-types`        | Type-checks all TypeScript files without emitting                |
| `pnpm format`             | Formats source files using Prettier                              |
| `pnpm --filter web <cmd>` | Executes script only on `apps/web`                               |

---

## ⚙️ Configuration & Customization

- **Target Countdown Date**:
  Defined in [FestHero.tsx](file:///Users/KeapeR/Desktop/vscode/damru26/apps/web/components/fest/FestHero.tsx) and [Countdown.tsx](file:///Users/KeapeR/Desktop/vscode/damru26/apps/web/components/fest/Countdown.tsx):

  ```tsx
  <Countdown targetDate={new Date("2026-11-27T10:00:00")} />
  ```

- **Curtain Shaders & Dynamics**:
  WebGL vertex & fragment shaders, cloth wave frequencies, velocity smoothing, and pleating parameters are located in [Curtain.tsx](file:///Users/KeapeR/Desktop/vscode/damru26/apps/web/components/fest/Curtain.tsx).

- **Theme & Colors**:
  Color tokens (`--color-royal-gold`, `--color-royal-maroon`, etc.) and typography definitions are set in [globals.css](file:///Users/KeapeR/Desktop/vscode/damru26/apps/web/app/globals.css).

---

## 📄 License

Private repository for Damru '26. All rights reserved.
