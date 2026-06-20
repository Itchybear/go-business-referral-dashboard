# Go Business — Referral Dashboard

A secure referral management dashboard built with React + Vite.

## Tech Stack

- React 18
- React Router v6
- js-cookie (JWT auth via cookies)
- Vite (build tool)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## Test Credentials

| Field    | Value             |
|----------|-------------------|
| Email    | admin@example.com |
| Password | admin123          |

## Features

- **Authentication** — JWT login via secure API; token stored in cookie
- **Protected Routes** — Unauthenticated users redirected to `/login`
- **Overview Metrics** — Live data from referrals API
- **Service Summary** — Table showing service referral stats
- **Share Referral** — Copy referral link and code to clipboard
- **Referrals Table** — Search, sort (by date), and paginated (10/page)
- **Referral Detail** — Full detail view per referral at `/referral/:id`
- **404 Page** — Clean not-found screen with back link

## Project Structure

```
src/
├── App.jsx              # BrowserRouter + Routes
├── main.jsx             # ReactDOM render (no Router here)
├── index.css            # Global tokens & reset
├── components/
│   ├── Navbar.jsx / .css
│   └── Footer.jsx / .css
└── pages/
    ├── LoginPage.jsx / .css
    ├── DashboardPage.jsx / .css
    ├── ReferralDetailPage.jsx / .css
    └── NotFoundPage.jsx / .css
```

## Deployment (Vercel)

1. Push to GitHub
2. Import repo in [vercel.com](https://vercel.com)
3. Framework preset: **Vite**
4. Click Deploy

No environment variables required — API keys are handled server-side.
