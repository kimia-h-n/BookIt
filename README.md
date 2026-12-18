# BookIt

A service-booking web app (think salons, clinics, gyms): browse businesses, pick a service, choose a date and time slot, and manage your reservations after signing in.

Built with **React** and **TanStack Query**, in about four days. The focus of this project is not the UI polish. It is **how the frontend is structured**: where state lives, how data moves from the screen to the API and back, and how the app behaves when things go wrong (expired sessions, double bookings, network failures).

## Live Demo & Video Walkthrough

- **Live Demo:** [Open BookIt](https://book-it-opal-tau.vercel.app/)
- **Video Walkthrough:** [Watch the 35-second demo](https://drive.google.com/file/d/1ZCoahm5oKX3_NgW0fyZallxuSG6zp21x/view?usp=sharing)

> **Note:** If company photos do not load in the live demo, enable a VPN and reload the page. The photos are served from Unsplash's CDN, which may not be reachable on some networks.


---

## What you can do in the app

- Browse and search companies by name, city, category, or service
- View a company and its services, then book a date and time slot (14-day booking window)
- Register / sign in, and stay signed in across reloads
- View and cancel your bookings
- Start a booking while logged out, sign in, and land back on the same booking with your date and time still selected

## Tech stack

| Concern | Choice |
|---|---|
| UI | React (function components, hooks) |
| Routing | React Router |
| Server state | TanStack Query (React Query) |
| Client/UI state | React Context |
| Build tool | Vite |
| Styling | Plain CSS, one stylesheet per component |
| Backend | In-browser mock API (see below) |

---

## Architecture

### The core idea: separate server state from UI state

| Kind of state | Where it lives | Why |
|---|---|---|
| **Server data** (companies, slots, bookings) | TanStack Query cache | Caching, loading/error states, and refetching come from one tool instead of hand-written `useEffect` + `useState` in every component |
| **Session** (who is logged in) | `AuthContext` | Needed app-wide, changes rarely |
| **UI state** (search text, selected category) | `CompanyContext` | Shared between the search bar, filter, and results list; derived results are memoized |
| **Form state** (selected date/time, input values) | Local `useState` in the component that owns the form | Nobody else needs it |

Components never send requests themselves. Server data reaches them through hooks from `queries/` and `mutations/` (and the session through `AuthContext`), so a component only knows *what* data it wants, not *how* it is fetched.
---

## How this was built

I'm upfront about where I used AI, because it reflects how I think about the work:

- **Written by me:** the architecture and the frontend code: component structure, state management split, routing, the API layer, the query/mutation hooks and cache invalidation strategy, and the auth/session flow on the client.
- **Delegated to AI, on purpose:**
  - **CSS.** I'm comfortable with layout and styling, but writing a stylesheet for every component is repetitive work with little learning value. I handed it off so my time went into structure and data flow. That means the visual design is functional and consistent rather than something I'd present as design work.
  - **The mock backend** (`src/mock/`). With no real server available, I needed one to build against. That's backend work outside what this role is about, so I specified what it had to do (endpoints, status codes, token behavior) and had it generated.

I'd rather show clearly where the effort went than pretend everything was hand-written.

---


### Data flow

```mermaid
flowchart TD
    UI["Components & pages"] -->|useQuery / useMutation| Hooks["queries/ and mutations/"]
    Hooks --> API["api/api.js<br/>typed endpoint functions"]
    API --> HTTP["api/http.js<br/>auth header, token refresh,<br/>error normalization"]
    HTTP -->|"transport() — the only line that changes<br/>when a real backend is connected"| Mock["mock/mockServer.js<br/>latency, router, auth check"]
    Mock --> Handlers["mock/handlers/<br/>auth, companies, bookings"]
    Handlers --> DB["mock/mockDb.js<br/>localStorage, serialized writes"]
    Hooks -. "on mutation success:<br/>invalidate bookings + affected slots" .-> Cache[("Query cache")]
    Cache --> UI
```

A booking, end to end:

1. `BookingForm` calls `useAvailableSlots(companyId, serviceId, date)`. The cache key includes all three, so each day is cached separately and refetched only when stale.
2. The user picks a slot and clicks Book. `useCreateBooking` runs `api.createBooking`, which goes through `http.js` to the server.
3. The server re-validates everything (date window, slot exists, not in the past, not already taken) and answers `201` or an error.
4. On success, the mutation **invalidates exactly two things**: that user's bookings list and the slots for that specific company/service/date. Everything else stays cached.
5. If another booking took the slot first, the server returns `409`. The form clears the selection and refetches the slots, so the user sees the real availability instead of a stale screen.

### The API layer is a deliberate seam

```
api/
  api.js    one function per endpoint, with JSDoc types (Booking, TimeSlot, ...)
  http.js   the HTTP client: get / post / delete, auth, refresh, errors
```

- `api.js` is the only place that knows URLs and payload shapes.
- `http.js` is the only place that knows about tokens and status codes.
- Swapping the mock for a real backend means replacing the body of one function, `transport()`, with `fetch`. No component, hook, or context changes. This was the main reason for building the layers this way.

### Authentication and session handling

- **Access token is kept in memory**, not in storage, and is short-lived (60 seconds in the demo, so the refresh flow is easy to observe).
- **Refresh token is stored in `localStorage`** and is **rotated on every use**; the old one is invalidated.
- When a request returns `401`, `http.js` refreshes silently and **retries the original request once**. The user never notices.
- If several requests fail at the same moment, they **share a single refresh call** (one in-flight promise), instead of racing to refresh with the same token.
- If the refresh fails, a registered handler logs the user out and the UI falls back to the guest state.
- Logging out in one tab logs out the others (listens to the `storage` event).
- After a page reload, `AuthContext` restores the session via `/auth/me`. Its status is `loading | authed | guest`, so the UI never flashes the wrong state.

> In a production app, the refresh token would live in an `httpOnly` cookie set by the server; `localStorage` is a trade-off made because the backend here is simulated.

### Handling errors and concurrency

- Every failure becomes an `ApiError` with a `status` and a human-readable `message`, including network failures. Components show messages; they don't parse responses.
- Booking is validated on the "server" too, not just in the form: format of the date, booking window, past times, unknown services.
- Slot availability is computed on the server from the offered schedule **minus confirmed bookings**, so the client never decides whether a slot is free.
- The mock database serializes all reads and writes through a promise queue, so two overlapping requests can't interleave and corrupt data (the same reason a real DB uses transactions).
- Cancelling is idempotent, and past bookings can't be cancelled.

---

## The mock backend

There was no server available, so the app talks to a small mock backend that runs in the browser. It mimics a REST API closely enough that the frontend is written as if it were real:

- **Router** with path params (`/bookings/:id/cancel`), public and protected routes
- **Random latency** (150-400 ms) so loading states are real, not theoretical
- **Handlers** for auth, companies, and bookings, with proper status codes (`201`, `401`, `404`, `409`, `422`)
- **Login throttling**: 5 failed attempts lock an email for a minute (`429` with `retryAfter`)
- **Persistence** in `localStorage`, seeded with a demo user and sample bookings
- Passwords hashed with salted SHA-256 (Web Crypto) and a token pair that mimics JWT access + refresh tokens

Company photos are hosted on Unsplash's CDN. A single `CompanyImage` component renders them in all three places they appear (cards, detail page, My Bookings), picks the right size for each, and falls back to an inline placeholder if a photo fails to load.

Availability data comes from a small JSON file with three sample days. Those days repeat as templates, so the demo always has bookable slots no matter what today's date is.

## Project structure

```
api/                      API layer (the seam to a real backend)
  api.js                  endpoint functions + JSDoc types
  http.js                 client: auth, silent refresh, error handling
data/                     companies and availability JSON
tests/                    Vitest suites (http client, mock server, date helpers)
src/
  context/                AuthContext, CompanyContext
  queries/                useQuery hooks (companies, slots, bookings)
  mutations/              useMutation hooks + cache invalidation
  pages/                  route-level components
  components/             feature-grouped UI (Home, Company, Booking, Form, ...)
  mock/                   in-browser backend (router, handlers, db, auth)
  utils/date.js           date helpers shared by client and mock server
  utils/companyImage.js   builds sized photo URLs, placeholder fallback
  main.jsx                QueryClient + Router setup
  App.jsx                 providers and routes
```

## Photo credits

Company photos are from [Unsplash](https://unsplash.com): Barney Goodman (salon), Harold Hisona (dental clinic), Salman Sidheek (gym), Vitaly Gariev (language school), Mustafa Sheikhmouss (garage), Ernesto Samaniego (skin clinic).

## Tests

```bash
npm test
```

28 tests with [Vitest](https://vitest.dev), running in about two seconds. They focus on the logic where bugs would hurt most, not on markup:

- **`api/http.js`**: silent refresh after a `401` with a single retry; concurrent failures sharing one refresh call; logout when the refresh is rejected; no refresh loop; network failures turned into readable errors
- **Mock server**: login and lockout after repeated failures, refresh-token rotation, protected routes, booking validation, `409` on a taken slot (including two simultaneous requests for the last one), idempotent cancel, and users being unable to see or cancel each other's bookings
- **Date helpers**: formatting, month boundaries, invalid dates

## Running locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`). No environment variables or backend are needed.

## What I'd do next

- Add component tests for the booking flow with React Testing Library (current tests cover the API client and mock server, not the UI)
- Add a protected-route wrapper instead of handling the guest state inside each page
- Move to TypeScript, starting from the shared API types already described in JSDoc
- Replace `transport()` with `fetch` against a real backend and move the refresh token to an `httpOnly` cookie
- Optimistic updates for cancelling a booking
