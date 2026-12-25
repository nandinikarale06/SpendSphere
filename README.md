<div align="center">

# 🔮 SpendSphere

### Smart Expense Tracking & Budget Management Application

A futuristic, **Midnight Aurora** fintech web application built with **React 19, TypeScript, Vite, Tailwind CSS, Zustand, Framer Motion, and Recharts** — featuring a living animated **Budget Orb**, a real-time **"Can I Afford This?" Simulator**, **Safe-to-Spend** bill tracking, **Multi-Scenario Forecasting**, and a **Financial Health Score**.

[![React](https://img.shields.io/badge/React-19-22D3EE?style=for-the-badge&logo=react&logoColor=0B0F1A)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-7C5CFF?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-A78BFA?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=0B0F1A)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-34D399?style=for-the-badge)](https://opensource.org/licenses/MIT)

**🔗 Repository:** [github.com/nandinikarale06/SpendSphere](https://github.com/nandinikarale06/SpendSphere)  
**🌐 Live Website:** _Pending Vercel deployment — connect this repo on Vercel to publish your live URL_

</div>

---

## 📌 Project Overview

**SpendSphere** transforms everyday personal finance into an intuitive, visual experience. Instead of burying numbers inside static spreadsheets, SpendSphere uses a reactive **Budget Orb**, interactive **category moons**, **predictive forecasts**, and **behavioral guardrails** (work-hours price tags & cooldown wishlists) to help students and young professionals spend intentionally.

The live deployment runs **100% client-side with zero AWS or paid backend services required**, using the browser's `localStorage` and **Web Crypto API** (salted SHA-256 password hashing) with per-user data isolation and an instant pre-loaded **Demo Account**.

---

## 🎯 Problem Statement

Most people overspend not because they lack willpower, but because traditional expense trackers only show **past** transactions:

- They fail to account for **upcoming recurring bills** before showing remaining balance.
- They offer **no live simulation** before making an impulse purchase.
- They present raw tables instead of **clear, visual financial health feedback**.
- They often require tedious signups or paid cloud subscriptions just to try them.

---

## ✨ Project Objectives

1. Provide a fast, responsive, zero-friction **expense tracker and budget manager** usable directly in any browser.
2. Calculate real **Safe-to-Spend** balance after accounting for unpaid bills and savings reserves.
3. Visualize spending habits through interactive **charts, heatmaps, and a living Budget Orb**.
4. Reduce impulse purchases with an **Affordability Simulator**, **Work-Hours Price Tag**, and **Anti-Impulse Cooldown Wishlist**.
5. Offer deterministic **budget threshold alerts**, **multi-scenario spending forecasts**, and an educational **0–100 Financial Health Score**.
6. Keep user records private with **salted SHA-256 authentication**, **per-user storage isolation**, **JSON/CSV/PDF exports**, and **one-click account deletion**.

---

## 🚀 Key Features

| Feature | Route | Description |
| :--- | :--- | :--- |
| **Living Budget Orb** | `/dashboard` | Animated liquid-wave SVG sphere shifting from Mint → Amber → Coral → Pulsing Red as spending increases, with orbiting category moons & historical time-slider replay. |
| **Can I Afford This? Simulator** | `/dashboard` | Natural-language purchase tester (e.g., *"Sony Headphones 4999"*) that live-animates the Orb and returns a Safe / Risky / Not Recommended verdict without saving. |
| **Expenses Ledger** | `/expenses` | Full CRUD, natural-language quick add (*"Swiggy 450 yesterday"*), search, filter, sort, duplicate, undo delete, tags, payment methods, and CSV export. |
| **Category Reports & Analytics** | `/reports` | Donut chart, budget vs. actual bar chart, weekday vs. weekend split, daily spend heatmap, automated insights, CSV & PDF export (`jsPDF`). |
| **Budget Management** | `/budget` | Monthly and category budget limits with glowing progress bars, rollover toggle, Student/Family/Minimal templates, and 50/30/20 rule recommender. |
| **Bills & Safe-to-Spend** | `/bills` | Recurring bills CRUD, interactive due-date calendar, double-count prevention when marking paid, and real-time Safe-to-Spend formula. |
| **Future Money Forecast** | `/forecast` | Recharts area chart comparing Conservative, Expected, and High spending trajectories with confidence badge and projected exceed-date warning. |
| **Financial Health Score** | `/health` | Transparent 0–100 indicator across Budget Adherence (30), Savings Progress (25), Consistency (20), and Emergency Reserve (25) with improvement tips. *(Educational only — not a credit score.)* |
| **Spending Alerts** | `/alerts` | Automatic flags for 50% / 80% / 100% budget thresholds, unusual expenses (> 2.5× category average), and overdue bills. |
| **Savings Goals** | `/goals` | Visual goal progress rings with celebratory confetti animation upon reaching targets. |
| **Work-Hours & Cooldown Wishlist** | `/wishlist` | Converts prices to work hours (`price ÷ hourlyWage`), enforces 24h / 48h / 7-day cooldown timers, and tracks impulse money saved. |
| **Profile & Settings** | `/profile`, `/settings` | Salted SHA-256 password updates, currency switcher (₹ / $ / € / £), dark/light theme toggle, custom categories, full JSON export, and account erasure. |
| **Guided Presentation Tour** | `/demo` | Interactive walkthrough ideal for live demos and evaluations. |
| **Future Scope Previews** | `/scan-receipt`, etc. | Informational *Coming Soon* pages for Receipt OCR, Subscriptions Hub, Wrapped, Round-Up Piggy, Voice Quick-Add, and Split Bills. |

---

## 🖼️ Screenshots

| Landing Page | Dashboard & Living Budget Orb |
| :---: | :---: |
| ![Landing Page](docs/screenshots/01_landing_desktop.png) | ![Dashboard](docs/screenshots/04_dashboard_desktop.png) |

| Affordability Simulator | Expenses Ledger |
| :---: | :---: |
| ![Simulator](docs/screenshots/05_simulator_desktop.png) | ![Expenses](docs/screenshots/06_expenses_desktop.png) |

| Category Reports | Budget Management |
| :---: | :---: |
| ![Reports](docs/screenshots/08_reports_desktop.png) | ![Budget](docs/screenshots/09_budget_desktop.png) |

| Bills & Calendar | Forecast & Scenarios |
| :---: | :---: |
| ![Bills](docs/screenshots/10_bills_desktop.png) | ![Forecast](docs/screenshots/11_forecast_desktop.png) |

| Mobile View | Light Mode |
| :---: | :---: |
| ![Mobile](docs/screenshots/20_dashboard_mobile.png) | ![Light Mode](docs/screenshots/21_dashboard_light_mode.png) |

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript 7 | Component-driven, type-safe user interface |
| **Build Tool** | Vite 8 | Fast dev server, HMR, optimized production bundles |
| **Styling** | Tailwind CSS 3.4 | Midnight Aurora design system & responsive layouts |
| **State Management** | Zustand 5 | Lightweight global reactive state |
| **Routing** | React Router 7 | Client-side SPA navigation with protected routes |
| **Animations** | Framer Motion + Canvas Confetti | Orb motion, smooth transitions, goal celebrations |
| **Data Visualization** | Recharts 3 + Lucide Icons | Interactive charts, heatmaps, and crisp icons |
| **Exports & Utilities** | jsPDF, html-to-image, date-fns | PDF/CSV exports and date calculations |
| **Client Storage & Auth** | `localStorage` + Web Crypto API | Per-user isolated storage & salted SHA-256 hashing |
| **Testing** | Vitest 5 | Unit tests for financial calculation engines |
| **Hosting** | Vercel (Free Hobby Tier) | Global CDN, automatic HTTPS, GitHub CI/CD |

---

## 🏗️ System Architecture

The live deployment uses a **zero-backend, privacy-first client-side architecture** hosted on **Vercel**. All financial calculations run deterministically in the browser with zero external server cost or cold starts.

```mermaid
flowchart TD
    User["User Browser / Mobile Device"]
    Vercel["Vercel Global Edge CDN<br/>(HTTPS + Security Headers + SPA Rewrites)"]

    subgraph SPA ["SpendSphere React 19 SPA"]
        Router["React Router 7<br/>(18+ Protected & Public Routes)"]
        UI["Midnight Aurora UI<br/>(Budget Orb, Simulator, Charts, Forms)"]
        Store["Zustand Global Store<br/>(useAppStore)"]
        Calc["Deterministic Calculation Engine<br/>(Safe-to-Spend, Forecast, Health, Alerts)"]
        Service["Data Service Layer<br/>(dataService.ts → localAdapter.ts)"]
        Crypto["Web Crypto API<br/>(Salted SHA-256 Auth Hashing)"]
    end

    Storage[("Browser localStorage<br/>(Per-User Namespaced Keys)")]

    User -->|"HTTPS Request"| Vercel
    Vercel -->|"Static HTML/JS/CSS"| Router
    Router --> UI
    UI <--> Store
    Store <--> Calc
    Store <--> Service
    Service --> Crypto
    Service <--> Storage
```

> **Note on `backend/` directory:** The repository also preserves un-deployed serverless blueprint files inside `backend/` from an earlier prototype phase. **No AWS services are integrated, configured, or required** to run or deploy SpendSphere.

---

## 📁 Folder Structure

```text
SpendSphere/
├── frontend/                     # Main React + TypeScript + Vite web application
│   ├── public/                   # Static assets (favicon.svg, icons.svg)
│   ├── src/
│   │   ├── components/           # Shared UI, Layout, GalaxyBackground, BudgetOrb, Simulator
│   │   ├── constants/            # Categories, colors, currencies, templates
│   │   ├── data/                 # Pre-seeded demo dataset (demoData.ts)
│   │   ├── pages/                # All app pages + auth/ + coming-soon/
│   │   ├── services/             # dataService.ts & localAdapter.ts
│   │   ├── store/                # Zustand global store (useAppStore.ts)
│   │   ├── tests/                # Vitest unit tests (calculations.test.ts)
│   │   ├── types/                # TypeScript domain interfaces
│   │   └── utils/                # Core calculation engines (calculations.ts)
│   ├── .env.example              # Frontend env template
│   ├── index.html                # HTML entry point
│   ├── package.json              # Frontend dependencies & scripts
│   ├── tailwind.config.js        # Midnight Aurora design tokens
│   └── vite.config.ts            # Vite + Vitest configuration
├── backend/                      # Optional un-deployed backend blueprint files (not used in live app)
├── docs/                         # Screenshots, diagrams, and PDF project report
├── .env.example                  # Root environment variable template
├── .gitignore                    # Security & build exclusions
├── vercel.json                   # Vercel build, SPA rewrites & HTTP security headers
├── package.json                  # Root workspace convenience scripts
└── README.md                     # Project documentation
```

---

## ⚙️ Installation & Local Execution

### Prerequisites
- **Node.js 20+** and **npm**

### Commands

```bash
# 1. Clone the repository
git clone https://github.com/nandinikarale06/SpendSphere.git
cd SpendSphere

# 2. Install dependencies (root + frontend)
npm install

# 3. Copy the environment variable template (optional — defaults to local mode)
cp .env.example frontend/.env

# 4. Start the local development server
npm run dev
```

Open `http://localhost:5173` in your browser and click **"Try Demo Free"** to explore the app with pre-loaded data.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite development server with hot reload |
| `npm run build` | Type-checks with `tsc -b` and creates production build in `frontend/dist` |
| `npm run preview` | Serves the production build locally for verification |
| `npm test` | Runs Vitest unit tests for financial calculation engines |

---

## 🔐 Environment Variables

Copy `.env.example` to `frontend/.env` (never commit `.env` files):

```env
# Runtime mode: "local" runs completely in the browser with localStorage + Web Crypto API.
VITE_MODE=local
```

No API keys, database URLs, or cloud secrets are required.

---

## ☁️ Deployment (Free Hosting on Vercel)

SpendSphere is pre-configured with `vercel.json` for one-click deployment on **Vercel's free Hobby plan** (automatic HTTPS, global CDN, SPA routing rewrites, security headers, and auto-redeploy on every push to `main`):

1. Sign in to [vercel.com](https://vercel.com) with your GitHub account.
2. Click **Add New → Project** and import **`nandinikarale06/SpendSphere`**.
3. Keep the detected settings (configured automatically by `vercel.json`):
   - **Install Command:** `npm --prefix frontend ci`
   - **Build Command:** `npm --prefix frontend run build`
   - **Output Directory:** `frontend/dist`
4. Add Environment Variable (optional, defaults to `local`):
   - `VITE_MODE` = `local`
5. Click **Deploy**. Your public HTTPS URL (`https://<your-project>.vercel.app`) will be live in ~30 seconds — and works even when your laptop and terminal are closed.

### Free-Tier Notes & Limitations
- **Data persistence:** Because the live app uses browser `localStorage`, data persists permanently inside each user's browser, but does not automatically sync across different devices or browsers. Users can transfer or back up data anytime using **Download JSON** in **Profile**.
- **Email alerts:** The email digest toggle saves preferences locally; actual email delivery requires a backend mail service.
- **Vercel Hobby limits:** Intended for personal/non-commercial projects with generous free bandwidth and automatic SSL certificates.

---

## 🧪 Testing

```bash
npm test
```

All **10 unit tests** in `frontend/src/tests/calculations.test.ts` pass, verifying:
- Safe-to-Spend math & double-counting prevention for paid/linked bills
- Forecast scenario ordering (`Conservative ≤ Expected ≤ High`) & confidence badges
- Financial Health Score clamping (`0–100`) & missing-data resilience
- Wishlist cooldown expiry timestamps & work-hours price conversion

---

## 🔮 Future Enhancements

- Optional **Node.js + Express + MongoDB Atlas** backend hosted on **Render** for cross-device cloud sync
- **Snap-to-Expense**: On-device receipt OCR scanning
- **Subscriptions Hub**: Automatic recurring charge detection
- **SpendSphere Wrapped**: Monthly/annual spending highlight cards
- **Round-Up Piggy**: Spare-change savings tracking
- **Voice Quick-Add**: Speech-to-expense entry
- **Split Bills**: Shared group expenses and settlement tracking

---

## 👩‍💻 Contributor

- **Nandini Karale** — [@nandinikarale06](https://github.com/nandinikarale06)  
  *Third-Year Computer Science & Engineering Student*

---

## 📄 License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
