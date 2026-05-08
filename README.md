# HelloFace Mobile Web Frontend

Frontend-only Next.js mobile-first web demo for the HelloFace reusable healthcare product lifecycle platform. The app is designed to feel operationally useful for healthcare, decontamination, laundry, supervision, procurement, client reviews, and investor demos while using only mock data and local state.

## What’s included

- Next.js App Router + React + TypeScript
- Tailwind CSS responsive mobile-first UI
- Frontend-only mocked role login for:
  - Admin
  - Supervisor
  - Operational user
  - Laundry staff
- Operational dashboard with prominent quick actions, urgent alerts, recent activity, and reporting snapshot
- Fast scan flow with manual fallback, recent scans, role-friendly action cards, and lightweight action explanations
- Asset inventory with product images, product-specific lifecycle logic, and mixed-product item detail views
- Quarantine module with checklist-driven release logic
- Inspection and validation workflow
- Alerts centre with role-aware visibility
- Product-specific public QR product pages
- Issue / damage reporting
- Reports with Operational / Client / Investor views
- Settings / profile
- SOP / guidance section
- Design system with reusable cards, buttons, chips, banners, progress bars, bottom sheets, charts, empty states, and toasts
- Zustand state layer and mock service layer ready for backend replacement later

## Tech stack

- `next`
- `react`
- `tailwindcss`
- `typescript`
- `zustand`
- `react-hook-form`

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL printed by Next.js in a mobile browser or device simulator.

Useful scripts:

```bash
npm run dev
npm run build
npm run typecheck
```

## Project structure

```text
app/
  layout.tsx                   Root web shell
  page.tsx                     Splash / app entry
  login/page.tsx               Mocked login + demo role selection
  (tabs)/
    layout.tsx                 Bottom mobile navigation
    dashboard/page.tsx         Main operational dashboard
    scan/page.tsx              Mocked scan experience
    assets/page.tsx            Searchable asset list
    alerts/page.tsx            Alerts centre
    reports/page.tsx           Reporting views
    profile/page.tsx           Settings and profile
  item/[id]/page.tsx           Asset detail and lifecycle view
  workflow/[status]/page.tsx   Guided lifecycle forms
  quarantine/page.tsx          Quarantine module
  inspection/page.tsx          Inspection / validation
  report-issue/page.tsx        Staff/public issue reporting
  public/[id]/page.tsx         Public QR landing page
  sop/page.tsx                 SOP / guidance placeholder

src/
  components/                  Reusable UI system
  constants/                   Product copy and app constants
  mocks/                       Realistic dummy datasets
  providers/                   App bootstrap and shared providers
  services/                    Mock API layer
  store/                       Zustand stores
  theme/                       Brand tokens and theme styles
  types/                       Domain types
  utils/                       Metrics, dates, lifecycle logic
```

## Frontend architecture

### 1. UI and navigation

- Next.js App Router powers the responsive route structure.
- Tailwind CSS handles the mobile-first visual system.
- Cross-screen UI patterns are built as reusable components instead of screen-local markup.
- The design system follows the HelloFace brand palette:
  - Primary: `#4DB7D3`
  - Secondary: `#1E5B7A`

### 2. State and mock domain layer

- `useSessionStore` handles mocked auth, role selection, onboarding, notification preferences, and offline state UI.
- `useAssetStore` holds assets, alerts, activity, reports, recent scans, and local workflow updates.
- `mockApi` simulates async loading and future backend behaviour.

### 3. Data model

The mock domain is structured so it can be swapped for real API calls later:

- `Asset`
- `Alert`
- `Activity`
- `IssueReport`
- `ProductDefinition`
- `ReportsState`
- `User`

## How to connect a real backend later

The current app is intentionally frontend-only. To integrate a backend later:

1. Replace the functions in `src/services/mockApi.ts` with real HTTP or GraphQL requests.
2. Keep the existing Zustand stores and simply move them from mocked responses to real service responses.
3. Reuse the domain types in `src/types/domain.ts` as the API contract source.
4. Add persistent auth and token handling into `useSessionStore`.
5. Replace placeholders for:
   - forgot password
   - photo upload
   - manuals / SOP content
   - public support links
   - notifications and escalations
6. If offline sync is required, add local persistence and queued mutation replay around `useAssetStore`.

## Product setup in this demo

- `Vision Surgical Mask`
  - reusable surgical mask
  - maximum wash limit: `75`
  - lifecycle status becomes more prominent as the wash limit approaches
  - end-of-life when the wash limit is reached
- `P3 Connect Half Mask Respirator`
  - respirator
  - filter replacement due every `30` days
  - due and overdue filter states are shown in the dashboard, alerts, assets list, item detail, and reports
- Quarantine is a controlled holding stage before safe release
- Role-aware visibility is represented in the frontend but remains mocked

## Notes

- This repository currently contains no backend.
- Native Expo and iOS artifacts were removed during the refactor because the target is now the mobile web.
- The UI attempts to use the provided product image paths for Vision and P3 Connect, with graceful fallback to branded placeholders if those files are not mounted in the runtime environment.
- The app is shaped for clarity, traceability, and low-friction use on busy operational shifts.
