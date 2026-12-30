# Cine Planet: Developer Guide

Marquee is the React frontend for a movie-watchlist backend. You can browse films, filter them by genre, create an account, log in, and save films to a personal watchlist.

This guide explains how the application is put together: how the code is organised, how data moves from the backend to the screen, which API endpoints are used, and what happens behind each user action.

---

## Contents

1. [Tech stack](#1-tech-stack)
2. [Running the project](#2-running-the-project)
3. [Folder structure](#3-folder-structure)
4. [How the frontend reaches the backend](#4-how-the-frontend-reaches-the-backend)
5. [API reference](#5-api-reference)
6. [The service layer (how we call the APIs)](#6-the-service-layer-how-we-call-the-apis)
7. [Application start-up flow](#7-application-start-up-flow)
8. [Global state with Context](#8-global-state-with-context)
9. [Pages](#9-pages)
10. [Components](#10-components)
11. [User flows, step by step](#11-user-flows-step-by-step)
12. [Props vs Context: how data is passed](#12-props-vs-context-how-data-is-passed)
13. [Styling conventions](#13-styling-conventions)
14. [Troubleshooting: what each error means](#14-troubleshooting-what-each-error-means)
15. [Known gaps and next steps](#15-known-gaps-and-next-steps)

---

## 1. Tech stack

| Area | Choice |
|---|---|
| UI library | React 19, plain JavaScript (`.jsx`, no TypeScript) |
| Build tool / dev server | Vite 8 |
| Routing | React Router 8 (`createBrowserRouter`, `RouterProvider`) |
| Styling | CSS Modules (one `.module.css` per component, no Tailwind) |
| Forms | react-hook-form + zod (via `@hookform/resolvers`) |
| Carousel | Swiper (hero spotlight) |
| Icons | lucide-react |
| Global state | React Context (`AuthProvider`, `WatchlistProvider`) |
| Backend | Separate repo `~/Desktop/express_prisma`: Express 5 + Prisma + Postgres, deployed at `https://movie-watchlist-ecru-eta.vercel.app` |

The visual design was first made in Google AI Studio with TSX and Tailwind. It was ported to JSX and CSS Modules, keeping the same look.

---

## 2. Running the project

```bash
npm install
npm run dev       # http://localhost:5173
npm run lint      # ESLint
npm run build     # production build into dist/
npm run preview   # serve the production build
```

There is no test runner. Check changes with `npm run lint` and `npm run build`.

**Environment** (`.env` in the project root):

```
VITE_API_URL=https://movie-watchlist-ecru-eta.vercel.app
```

To use a local backend instead, set `VITE_API_URL=http://localhost:5001` and **restart** `npm run dev`. The config file is only read when the server starts.

---

## 3. Folder structure

```
src/
├── main.jsx              Entry point: mounts <RouterProvider>
├── router.jsx            All routes + the context providers
├── App.jsx               Root layout: Navbar, <Outlet/> (the page), Footer
├── index.css             Global CSS: fonts as CSS variables, body reset
│
├── services/             Everything that talks to the backend
│   ├── api.js            request(): the shared fetch wrapper
│   ├── authService.js    login, register, logout, getMe
│   ├── movieService.js   getAllMovies
│   └── watchlistService.js  getWatchlist, addToWatchlist, removeFromWatchlist
│
├── context/              App-wide state (React Context)
│   ├── authContext.js        AuthContext + useAuth() hook
│   ├── authProvider.jsx      Holds the logged-in user
│   ├── watchlistContext.js   WatchlistContext + useWatchlist() hook
│   └── watchlistProvider.jsx Holds the user's watchlist + toggleSave()
│
├── pages/                One component per route
│   ├── HomePage.jsx          /            hero + genre tabs + movie grid
│   ├── WatchlistPage.jsx     /watchlist   saved films (logged-in only)
│   ├── LoginPage.jsx         /login
│   ├── RegisterPage.jsx      /register
│   └── NotFoundPage.jsx      anything else
│
├── components/           Reusable UI pieces, one folder each
│   ├── Navbar/           Fixed top bar (3 looks: overHero / glass / solid)
│   ├── Footer/           Global footer
│   ├── HeroSpotlight/    Swiper carousel of featured films
│   ├── GenreTabs/        Pill tabs to filter by genre
│   ├── MovieCard/        Portrait card used in the Home grid
│   ├── WatchlistCard/    Landscape card with a Remove button
│   ├── FilmPoster/       Poster image, or generated SVG art if none
│   ├── Loading/          Skeleton grid or spinner
│   └── Auth/             AuthLayout, LoginForm, RegisterForm, AuthField
│
└── assets/images/        Login / register side images
```

**Rule of thumb for where code goes:**

| If the code… | It goes in |
|---|---|
| calls the backend | `services/` |
| is needed by many pages (who's logged in, the watchlist) | `context/` |
| is a whole screen tied to a URL | `pages/` |
| is a reusable piece of UI | `components/` |

---

## 4. How the frontend reaches the backend

The frontend **never uses the full backend URL in its code**. Every request uses a relative path that starts with `/api`:

```js
fetch("/api/auth/login")
```

During development, the Vite dev server forwards (proxies) those requests to the real backend:

```
.env               VITE_API_URL=https://movie-watchlist-ecru-eta.vercel.app
  │  read once at start-up by loadEnv()
  ▼
vite.config.js     server.proxy["/api"] → target: env.VITE_API_URL

Browser:  fetch("/api/auth/login")
  │  the browser adds the current origin
  ▼
http://localhost:5173/api/auth/login          ← Vite dev server
  │  proxy rule "/api" matches, so Vite forwards it
  ▼
https://movie-watchlist-ecru-eta.vercel.app/api/auth/login   ← real backend
```

```js
// vite.config.js
const env = loadEnv(mode, import.meta.dirname, "");
server: {
  proxy: {
    "/api": { target: env.VITE_API_URL || "http://localhost:5001", changeOrigin: true },
  },
},
```

### Why a proxy instead of calling the backend directly?

1. **CORS.** The backend sends no CORS headers, so the browser blocks responses from a different origin. Through the proxy, the browser only ever talks to `localhost:5173`.
2. **Cookies.** The login cookie `sid` is `httpOnly` and `sameSite: "strict"`. Strict cookies are only sent on same-site requests. With the proxy, every request is same-origin, so the cookie travels automatically.

> In production there is no Vite dev server, so the deployed frontend needs a rewrite that forwards `/api/*` to the backend (for example in `vercel.json`). That hasn't been added yet. See [section 15](#15-known-gaps-and-next-steps).

---

## 5. API reference

All paths below are relative to `/api`. Endpoints marked 🔒 need the `sid` cookie; without it they return `401`.

### Auth: `/api/auth`

| Method & path | Body | Success | Used by |
|---|---|---|---|
| `POST /auth/register` | `{ username, email, password }` | `201`, `{ status, data: { user } }`, and sets the `sid` cookie (you're logged in) | `RegisterPage` |
| `POST /auth/login` | `{ email, password }` | `200`, `{ status, data: { user } }`, sets the `sid` cookie | `LoginPage` |
| 🔒 `POST /auth/logout` | none | `200`, deletes the session, clears the cookie | `Navbar` (Log Out) |
| 🔒 `GET /auth/me` | none | `200`, `{ status, data: { user } }`; `401` if not logged in | `AuthProvider` on start-up |

`user` is always `{ id, username, email }`.

**Validation rules (backend):**

- `username`: 3–30 characters.
- `email`: valid email, trimmed and lowercased.
- `password` (register): 8–128 characters, with at least one lowercase letter, one uppercase letter and one number.
- `password` (login): required.

### Movies: `/api/movies`

| Method & path | Query | Success | Used by |
|---|---|---|---|
| `GET /movies` | `page`, `limit` (max 100) | `200`, `{ status, data: Movie[], pagination: { page, limit, total, totalPages } }` | `HomePage` (via `getAllMovies`) |

**Movie object** (the "raw API movie"):

```js
{
  id: "uuid",
  title: "…",
  description: "…",
  overview: "…" | null,
  releaseDate: "2019-05-30T00:00:00.000Z" | null,   // ISO date
  genres: ["Drama", "Crime"],
  runtime: 132 | null,                              // minutes
  posterUrl: "https://…" | null,
  ratingCount: 0 | null,
}
```

> There is **no** rating score, director or cast in the API. Get the year with `new Date(releaseDate).getUTCFullYear()`, not `getFullYear()`. The dates are stored at UTC midnight, so `getFullYear()` can return the previous year in time zones west of UTC.

### Watchlist: `/api/watchlist` (all 🔒)

| Method & path | Body | Success | Used by |
|---|---|---|---|
| `GET /watchlist/get-watchlist` | none | `200`, `{ message, data: WatchlistItem[] }` (newest first, each with its `movie`) | `WatchlistProvider` |
| `POST /watchlist/create-watchlist` | `{ movieId, userId, status: "PLANNED" }` | `201`, `{ message, data: WatchlistItem }`; `409` if already saved | `toggleSave` (add) |
| `PUT /watchlist/update-watchlist/:id` | `{ status?, rating? }` | `200` | not used yet |
| `DELETE /watchlist/delete-watchlist/:id` | none | `200` | `toggleSave` (remove) |

**WatchlistItem object:**

```js
{
  id: "uuid",            // ← the WATCHLIST ITEM id (use this for update/delete)
  userId: "uuid",
  movieId: "uuid",       // ← the MOVIE id
  status: "PLANNED" | "WATCHING" | "WATCHED",
  rating: null,
  createdAt, updatedAt,
  movie: { …raw API movie… }   // included by get-watchlist
}
```

> ⚠️ Update and delete take the **watchlist item id**, not the movie id. The frontend keeps a `movieId → itemId` map for this (see [section 8](#8-global-state-with-context)).

> ⚠️ The **deployed** backend's validator requires `userId` and `status` in the create body, so the frontend sends them. The local backend repo has an uncommitted fix that takes the user from the session instead. The current frontend body works with both versions.

### Error response shapes

The backend returns errors in three different shapes:

```js
{ message: "Invalid email or password" }                       // most errors
{ error: "…" }                                                 // a few errors
{ message: "Validation failed",                                // zod validation (400)
  errors: [{ field: "email", message: "Invalid email address" }] }
```

`api.js` turns all three into one consistent JavaScript `Error` (next section).

---

## 6. The service layer (how we call the APIs)

Components and pages **never call `fetch` themselves**. They call a function from `services/`, and those functions go through one shared wrapper.

### `services/api.js`: the single fetch wrapper

```js
export async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));   // empty body → {}

  if (!res.ok) {
    const error = new Error(data.message || data.error || `Request failed (${res.status})`);
    error.status = res.status;                              // 400, 401, 409, 422…
    error.fieldErrors = Object.fromEntries(                 // { email: "…", password: "…" }
      (data.errors ?? []).map((e) => [e.field, e.message])
    );
    throw error;
  }
  return data;
}
```

What it does for every request:

1. Adds the `/api` prefix, so callers write `"/auth/login"`.
2. Turns `body` into JSON and sets the `Content-Type` header.
3. Parses the JSON response, and doesn't crash when the body is empty.
4. **Throws** for any non-2xx status, with:
   - `error.message`: a human-readable message from whichever shape the backend used.
   - `error.status`: so callers can react (`401` → go to login, `409` → already saved).
   - `error.fieldErrors`: per-field messages, which the forms show under each input.

The browser sends the `sid` cookie automatically because the request is same-origin. No token handling is needed in JavaScript, and JavaScript *can't* read an `httpOnly` cookie anyway.

### The service files

```js
// authService.js
login(email, password)              → POST /auth/login
register(username, email, password) → POST /auth/register
logout()                            → POST /auth/logout
getMe()                             → GET  /auth/me

// watchlistService.js
getWatchlist()                      → GET    /watchlist/get-watchlist            → returns data (items[])
addToWatchlist(movieId, userId)     → POST   /watchlist/create-watchlist         → returns data (item)
removeFromWatchlist(itemId)         → DELETE /watchlist/delete-watchlist/:itemId

// movieService.js
getAllMovies()                      → GET /movies?limit=100                      → returns data (movies[])
```

> `movieService.js` uses `fetch` directly instead of `request()`. It works the same way for this simple GET. Switching it to `request("/movies?limit=100")` would make it consistent.

### The layers

```
Component / Page     "save this movie"         → calls toggleSave(movie)
      │
Context (Provider)   updates the screen, picks the right call
      │
Service              addToWatchlist(movieId, userId)
      │
api.js request()     fetch + JSON + error normalising
      │
Vite proxy           /api → backend
      │
Backend              Express route → middleware → controller → Prisma → Postgres
```

Each layer only knows about the one below it, so a page never needs to know a URL, and `api.js` never needs to know about React.

---

## 7. Application start-up flow

```
index.html
  └ <div id="root">
main.jsx
  └ <StrictMode>
      └ <RouterProvider router={router}>             (react-router/dom)
router.jsx  path "/"
  └ <AuthProvider>                                   ① asks GET /api/auth/me
      └ <WatchlistProvider>                          ② when a user exists: GET get-watchlist
          └ <App>                                    ③ layout
              ├ <Navbar watchlistCount={count}/>
              ├ <main> <Outlet/> </main>            ④ the page for the current URL
              └ <Footer watchlistCount={count}/>
```

**Routes** (`router.jsx`):

| URL | Page |
|---|---|
| `/` | `HomePage` |
| `/watchlist` | `WatchlistPage` |
| `/login` | `LoginPage` |
| `/register` | `RegisterPage` |
| `*` | `NotFoundPage` |

**Why the providers are in `router.jsx` and not `main.jsx`:**

- `WatchlistProvider` uses `useNavigate()` (to send guests to `/login`), so it must be **inside** the router.
- `WatchlistProvider` uses `useAuth()`, so it must be **inside** `AuthProvider`.
- `App` reads `count` from `useWatchlist()`, so it must be **inside** `WatchlistProvider`.

**What `App.jsx` does:**

- On `/login` and `/register` (`FULL_SCREEN_PAGES`), it renders only `<Outlet/>`. The auth pages have their own split-screen layout, with no Navbar or Footer.
- On every other page it renders a flex column (`min-height: 100vh`) with Navbar, `<main style={{ flex: 1, paddingTop: 64 }}>` and Footer. The `paddingTop: 64` makes room for the fixed 64px Navbar, and `flex: 1` keeps the footer at the bottom of short pages.

**What happens in the first second:**

1. `AuthProvider` starts with `user = null` and `checking = true`, and calls `GET /api/auth/me`.
2. If the browser has a valid `sid` cookie, the result is `200` and `user = { id, username, email }`. Otherwise it's `401` and `user` stays `null`. Either way, `checking` then becomes `false`.
3. If there's a user, `WatchlistProvider` calls `GET /api/watchlist/get-watchlist` and stores the items.
4. The page renders. While `checking` is `true`, the Navbar shows neither Sign In nor Log Out, and the Watchlist page shows a spinner. This avoids a flash of the wrong UI.

---

## 8. Global state with Context

Two pieces of state are needed almost everywhere: **who is logged in** and **what's in their watchlist**. They live in React Context so any component can read them without passing props through every level.

Each context is split into two files:

- `xxxContext.js`: `createContext()` plus the `useXxx()` hook.
- `xxxProvider.jsx`: the component that holds the state.

The split keeps ESLint's `react-refresh` rule happy: a file that exports a component shouldn't also export hooks or other values.

### AuthProvider: `useAuth()`

```js
const { user, checking, login, register, logout } = useAuth();
```

| Value | Meaning |
|---|---|
| `user` | `{ id, username, email }` or `null` |
| `checking` | `true` until `/auth/me` has answered |
| `login(email, password)` | calls the API, then `setUser(res.data.user)` |
| `register(username, email, password)` | calls the API, then `setUser(...)`, because the backend logs you in on register |
| `logout()` | calls the API, then **always** `setUser(null)` (in `finally`), even if the session had already expired and the call returned `401` |

`login` and `register` **throw** on failure (the error from `api.js`), so the form pages can catch it and show the message.

### WatchlistProvider: `useWatchlist()`

```js
const { items, savedIds, loading, toggleSave, count } = useWatchlist();
```

| Value | Meaning |
|---|---|
| `items` | the user's WatchlistItems (each with `.movie`) |
| `savedIds` | a `Set` of saved **movie** ids, for a fast `savedIds.has(movie.id)` check |
| `loading` | `true` while the watchlist for the current user is loading |
| `toggleSave(movie)` | save if not saved, remove if saved. Takes the **whole raw movie** |
| `count` | `items.length`, shown in the Navbar badge |

**How `items` and `loading` are worked out.** The state is stored as `{ userId, items }`, together with *whose* list it is:

```js
const items   = user && data.userId === user.id ? data.items : EMPTY;
const loading = Boolean(user) && data.userId !== user.id;
```

They're calculated during render instead of being reset in an effect. The lint rule `react-hooks/set-state-in-effect` forbids calling `setState` synchronously inside an effect. A nice side effect: on logout, `user` becomes `null`, so `items` is instantly empty with no extra code. A new user never sees the previous user's list.

**Loading the list:** an effect runs whenever `user` changes, calls `getWatchlist()`, and stores `{ userId: user.id, items }`. A `cancelled` flag ignores late answers if the user changed in the meantime.

**`toggleSave(movie)`: optimistic updates.** The screen changes *before* the server answers, so the bookmark feels instant. If the request fails, the change is undone.

```
toggleSave(movie)
 ├ still checking /me?          → do nothing
 ├ not logged in?               → navigate("/login", { state: { from: current page } })
 ├ already in progress?         → ignore (stops double clicks)
 ├ remember `previous` items     (for undo)
 │
 ├ IF saved → REMOVE
 │    itemId = itemIdByMovieId.get(movie.id)      (movie id → watchlist item id)
 │    remove it from items now                     (screen updates)
 │    await removeFromWatchlist(itemId)
 │
 ├ ELSE → ADD
 │    add { id: "temp-<movieId>", movieId, movie } now   (screen updates)
 │    created = await addToWatchlist(movie.id, user.id)
 │    swap the temp item for the real one (real id needed for a later delete)
 │
 └ ON ERROR
      409 → already saved on the server: keep it, no undo
      other → setItems(previous)   (undo)
      401 → session expired: go to /login
```

---

## 9. Pages

Each page owns its own loading, error and data state (`useState` + `useEffect`) and shows `<Loading>` while waiting.

### HomePage (`/`)

1. Calls `getAllMovies()` once on mount, which stores `movies` and handles `loading` and `error`.
2. Renders `HeroSpotlight` with the first 5 movies. It sits under the transparent Navbar: `.hero { margin-top: -64px }` cancels App's padding.
3. Renders the **"Browse by Genre"** section (`id="genres"`, which the Navbar and Footer "Genres" links scroll to). It contains:
   - `GenreTabs`: tabs built from the movies' genres.
   - a grid of `MovieCard`s filtered by `selectedGenre`.
4. Saving uses `toggleSave(movie)` from context, and `isSaved` comes from `savedIds.has(movie.id)`.

### WatchlistPage (`/watchlist`)

The guards run in this order:

```
checking → spinner "Checking your session"
!user    → <Navigate to="/login" state={{ from: "/watchlist" }} replace/>
loading  → skeleton grid
```

Then it renders:

- "Back to Home", "PERSONAL QUEUE", **"Hi, {username}"**, "Your Watchlist".
- A summary: `N saved films · Xh Ym total runtime` (sum of `movie.runtime`).
- `GenreTabs`, shown only when the saved films cover more than one genre. If the selected genre no longer has any films, the page falls back to "All".
- A grid of `WatchlistCard`s. Remove calls `toggleSave(item.movie)`, which deletes by item id.
- An empty state ("No films saved yet" with a link to Home) when there's nothing saved.

> Hooks (`useState`) are declared **before** the early `return`s. React requires hooks to run in the same order on every render.

### LoginPage (`/login`) and RegisterPage (`/register`)

Both use **react-hook-form + zod**:

```
zod schema (mirrors the backend rules)
   ▼
useForm({ resolver: zodResolver(schema) })  → register, handleSubmit, errors, isSubmitting
   ▼
<LoginForm onSubmit={handleSubmit(onLogin)} getFieldProps={register} errors={errors}
           formError={serverError} isSubmitting={isSubmitting} />
```

- **Client validation** runs first, so a bad email or a too-short password never reaches the server.
- **Server errors:**
  - `RegisterPage` maps `err.fieldErrors` onto fields with `setError(field, …)` and shows anything else in the red banner.
  - `LoginPage` shows `err.message` in the banner (for example "Invalid email or password").
- **Success** calls `navigate(location.state?.from ?? "/", { replace: true })`, which returns the user to where they came from, such as `/watchlist`.
- Register's schema has extras the backend doesn't check: `confirmPassword` (must match, via `.refine`) and `terms: z.literal(true)`.

---

## 10. Components

### Two movie "shapes"

| Shape | Fields | Who uses it |
|---|---|---|
| **Raw API movie** | `posterUrl`, `releaseDate`, `runtime`, `genres` | `MovieCard`, `WatchlistCard`, `HeroSpotlight`, `GenreTabs` |
| **Design (poster) shape** | `posterImage`, `heroImage`, `year`, `director`, `artTheme` | `FilmPoster` only |

The cards take the raw movie and build the poster shape for `FilmPoster`:

```js
const posterMovie = { id, title, year, posterImage: posterUrl };
<FilmPoster movie={posterMovie} />
```

Know which shape a component expects before passing data in.

### Component props

| Component | Props | Notes |
|---|---|---|
| `Navbar` | `theme`, `onToggleTheme`, `watchlistCount`, `onSelectGenreLink`, `transparentAtTop` | Reads `useAuth()`. Guests see Sign In / Register; logged-in users see a **Log Out** ghost pill next to Watchlist (in the hamburger menu on phones). Three looks: `overHero` (on `/` at the top), `glass` (top of other pages), `solid` (after 40px scroll or with the menu open). |
| `Footer` | `theme`, `onToggleTheme`, `watchlistCount`, `genres`, `onSelectGenre` | Newsletter is visual only. "Back to top". |
| `HeroSpotlight` | `movies` (raw), `savedIds`, `onToggleSave(id)`, `onOpenDetails` | Swiper fade carousel, 7s autoplay (off for reduced motion), custom arrows and progress bars driven by the Swiper instance, `--hero-progress` CSS variable, hidden slides get `inert`. |
| `GenreTabs` | `movies` (raw), `selected`, `onSelect(genre)`, `label` | Builds "All" + genres with counts (most common first). Controlled: the parent owns `selected`. Plain toggle buttons (`aria-pressed`). |
| `MovieCard` | `movie` (raw), `isSaved`, `onToggleSave`, `onOpen` | Portrait card for the Home grid. |
| `WatchlistCard` | `movie` (raw), `onRemove(movie)`, `onOpen(movie, startTrailer)` | Landscape card (stacked on phones). Preview / Details buttons call `onOpen`, which isn't wired yet. |
| `FilmPoster` | `movie` (poster shape), `variant`, `className`, `showPlateTitle`, `priority` | Shows the image; if missing or broken, draws an SVG "plate". |
| `Loading` | `variant` (`grid` / `spinner`), `count`, `label`, `size`, `inline`, `className` | Skeleton cards or a spinner. |
| `AuthLayout` | `mode` (`login` / `register`), `children`, `theme`, `onToggleTheme` | Split-screen page with an image side. |
| `LoginForm` / `RegisterForm` | `onSubmit`, `getFieldProps(name)`, `errors`, `formError`, `isSubmitting` | Presentational only. `getFieldProps` is designed so react-hook-form's `register` can be passed straight in. |
| `AuthField` | `id`, `label`, `error`, `labelAction`, …any `<input>` props | Spreads the rest onto `<input>`. In React 19, `ref` arrives as a normal prop. |

---

## 11. User flows, step by step

### A. Opening the app

```
Browser loads /         → AuthProvider: GET /api/auth/me
                            ├ 200 → user set → WatchlistProvider: GET get-watchlist
                            └ 401 → user = null (guest)
HomePage                → GET /api/movies?limit=100 → hero + tabs + grid
```

### B. Registering

```
/register → fill form → zod checks on the client
  → useAuth().register(username, email, password)
     → POST /api/auth/register
        ├ 201 → backend sets the sid cookie, user is set
        │       → WatchlistProvider loads the (empty) watchlist
        │       → navigate to "from" or "/"
        └ 400 → fieldErrors shown under the inputs; 422 (e.g. email taken) / other → banner
```

### C. Logging in

```
/login → zod checks → useAuth().login(email, password)
  → POST /api/auth/login
     ├ 200 → sid cookie set, user set → watchlist loads → navigate back
     └ 422 → "Invalid email or password" in the banner
```

### D. Saving a film (logged in)

```
Click the bookmark on a MovieCard
  → toggleSave(movie)
     → temp item added → bookmark fills instantly, Navbar count +1
     → POST /api/watchlist/create-watchlist { movieId, userId, status: "PLANNED" }
        ├ 201 → temp item replaced by the real one (real id)
        ├ 409 → already saved, keep it
        └ error → undo (bookmark empties again)
```

### E. Saving a film as a guest

```
Click the bookmark → toggleSave → no user
  → navigate("/login", { state: { from: "/" } })
  → after login → navigate back to "/"
```

### F. Removing from the watchlist

```
/watchlist → click "Remove" on a WatchlistCard
  → onRemove → toggleSave(item.movie)
     → card removed instantly, count −1
     → DELETE /api/watchlist/delete-watchlist/<itemId>
        └ error → card comes back
```

### G. Filtering by genre

```
Click a tab in GenreTabs → onSelect("Drama") → page's setSelectedGenre("Drama")
  → page re-renders → only Drama films in the grid, Drama tab highlighted
(No API call: filtering happens in the browser on data already loaded.)
```

### H. Logging out

```
Click "Log Out" in the Navbar → useAuth().logout()
  → POST /api/auth/logout → server deletes the session, clears the cookie
  → setUser(null) (always, even on 401)
     → Navbar shows Sign In / Register again
     → watchlist items become empty (worked out from user)
  → navigate("/")
```

### I. Visiting /watchlist while logged out

```
WatchlistPage → checking? spinner → !user → <Navigate to="/login" state={{ from: "/watchlist" }}/>
  → after login → back to /watchlist
```

---

## 12. Props vs Context: how data is passed

| Kind of data | Who needs it | How it travels |
|---|---|---|
| Logged-in user, watchlist, `toggleSave`, `logout` | many components on many pages | **Context**: `useAuth()`, `useWatchlist()` |
| Page-level UI state (e.g. `selectedGenre`) | one page and its children | **`useState` in the page**, passed one level down as props |
| What a card or tab should show | only that child | **Props** from the direct parent |

**Data down, events up.** A parent passes values *down* as props and passes functions so the child can report *up*:

```jsx
// WatchlistPage
const { items, toggleSave } = useWatchlist();            // from context
const [selectedGenre, setSelectedGenre] = useState("All"); // page state

<GenreTabs movies={savedMovies} selected={activeGenre} onSelect={setSelectedGenre} />
<WatchlistCard movie={item.movie} onRemove={() => toggleSave(item.movie)} />
```

`GenreTabs` is a **controlled component**: it doesn't store which tab is active. The page owns that value, because both the tabs and the grid need it. Moving shared state into the common parent like this is called *lifting state up*. Because `GenreTabs` takes `movies` as a prop instead of reading the watchlist context, the same component works on Home (all movies) and on the Watchlist page (saved movies).

**Prop drilling** means passing values through components that don't use them, just to reach a deeper one. Context avoids that for app-wide data: each component that needs the user or the watchlist calls the hook directly.

---

## 13. Styling conventions

- **CSS Modules:** `Component/Component.jsx` + `Component.module.css`. Class names are scoped automatically (`styles.card`).
- **Theme:** dark mode is a `dark` class on `<html>`. Each module declares its colours as CSS variables on its root class (light values), and overrides them under `:global(.dark) .root`. No theme toggle state is wired up yet.
- **Palette** (light / dark):

  | Role | Light | Dark |
  |---|---|---|
  | Ink | `#141416` | `#F5F3EE` |
  | Muted | `#5C5C64` | `#A1A1AA` |
  | Brass accent | `#A67524` | `#E2B466` |
  | Background | `#F8F7F4` | `#09090B` |
  | Danger (Log Out hover) | `#B23B2E` | `#F08A7A` |

- **Fonts:** loaded from Google Fonts in `index.html`. Use `var(--font-display)` (Fraunces) for headings and `var(--font-sans)` (DM Sans) for text.
- **Breakpoints:** 640 / 768 / 1024 / 1280px (the same as Tailwind's), mobile-first with `min-width` media queries.
- **Motion:** animations are turned off or reduced under `prefers-reduced-motion`.
- **Swiper CSS:** imported inside `HeroSpotlight.jsx` (`swiper/css`, `swiper/css/effect-fade`).

---

## 14. Troubleshooting: what each error means

| Status | From | Meaning | Where it shows |
|---|---|---|---|
| `400` | `validateRequest` (zod) | The body is malformed (bad email, missing field). Has `errors[]` | Form field errors |
| `401` | `authMiddleware` | No cookie or session expired | Watchlist actions go to `/login`; `/me` → guest |
| `403` | watchlist controller | The item belongs to another user | n/a |
| `404` | controllers | Movie or watchlist item not found | banner / undo |
| `409` | create-watchlist | Film already in the watchlist | Watchlist keeps the ✓ |
| `422` | login / register controllers | Login: **wrong email or password** (or the account doesn't exist in this database). Register: e.g. the user already exists | Form banner |
| `500` | backend | Server error | banner / undo |

**Common gotchas:**

- **A red line in the console for a 4xx is normal.** Chrome logs every failed `fetch`, even when the code handles it.
- **"Failed to fetch" or a CORS error** means something used the absolute backend URL. Always use relative `/api/...`.
- **Logged in locally but the account "doesn't exist"**: the proxy points at the *deployed* backend's database. Accounts created against a local backend aren't there.
- **Changed `.env` and nothing happened**: restart `npm run dev`.
- **Vite refuses to start**: a dev server is already running on `:5173`. Use that one.

---

## 15. Known gaps and next steps

- **Production `/api` rewrite:** add a `vercel.json` rewrite from `/api/:path*` to the backend, otherwise the deployed frontend can't reach the API (and cookies need same-origin).
- **Backend fix not deployed:** the local `express_prisma` changes (take `userId` from the session, `status` optional, auth before validation) are uncommitted. Until they're deployed, the backend trusts `userId` from the request body.
- **Theme toggle:** the Navbar and Footer accept `theme` / `onToggleTheme`, but no state is wired up.
- **`#trending` section:** the Navbar and Footer "Trending" links scroll to an id that doesn't exist yet.
- **Details / trailer view:** `onOpen` / `onOpenDetails` on the cards and hero aren't connected to anything.
- **Watchlist extras from the design:** sort menu, "Clear All", and status (Planned / Watching / Watched) using `update-watchlist`.
- **Footer Account column:** still shows Sign In / Create Account to logged-in users.
- **Pagination:** Home loads at most 100 movies (`limit=100`).
- **`movieService.js`:** could use `request()` like the other services.
