# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Vite dev server on http://localhost:5173 (proxies /api, see below)
npm run build     # production build to dist/
npm run lint      # ESLint (flat config, eslint.config.js) over all .js/.jsx
npm run preview   # serve the production build
```

There is no test runner. Verify changes with `npm run lint` and `npm run build`.

Vite refuses to start a second dev server for this project while one is running (command lock). Reuse the running one on :5173 instead of starting another.

## What this is

The React 19 + Vite frontend ("Marquee") for a movie-watchlist backend. It is plain JavaScript (`.jsx`), not TypeScript. The UI is being ported to match a design reference made in Google AI Studio, which was written in TSX + Tailwind. That design is not in the repo. Port it to JSX + **CSS Modules** (no Tailwind), keeping the visual result the same.

## Backend integration

- Separate repo: `~/Desktop/express_prisma` (Express 5 + Prisma + Postgres), deployed at `https://movie-watchlist-ecru-eta.vercel.app`.
- **Always call the API with relative `/api/...` URLs.** `vite.config.js` proxies `/api` to `VITE_API_URL` from `.env` (read with `loadEnv`, because `import.meta.env` doesn't work in the config file). The backend sends **no CORS headers**, so the browser blocks fetches to the absolute Vercel URL.
- Auth is a httpOnly `sid` cookie with `sameSite: "strict"`, so requests must stay same-origin: the Vite proxy in development, and a Vercel rewrite of `/api/*` in production (not added yet). `GET /api/auth/me` returns the current user, or 401.
- Endpoints: `GET /api/movies?page&limit` (limit max 100; response is `{ status, data: Movie[], pagination }`), `POST /api/auth/{register,login,logout}`, and `/api/watchlist/{create-watchlist,get-watchlist,update-watchlist/:id,delete-watchlist/:id}`. Watchlist update and delete use the **watchlist item id**, not the movie id. Register expects `username`, not a name.
- API movie fields: `id, title, description, overview, releaseDate (ISO), genres[], runtime, posterUrl, ratingCount`. There is no rating score, director or cast. Use `getUTCFullYear()` for the year, not `getFullYear()`.

## Architecture

- `main.jsx` → `RouterProvider` (import from `react-router/dom`) → `router.jsx` (`createBrowserRouter`) → `App.jsx` is the root layout route, and the pages render in its `<Outlet />`.
- `App.jsx` renders the global fixed `Navbar` (64px tall, so the content gets `paddingTop: 64`). It skips the Navbar for the paths in `FULL_SCREEN_PAGES` (`/login`, `/register`), which use `AuthLayout`'s own split-screen chrome. The global `Footer` is rendered after `<main>` and skipped on the same pages. App's wrapper is a flex column with `min-height: 100vh` and `main` set to `flex: 1`, so the footer stays at the bottom of short pages. The Navbar and Footer "Trending" and "Genres" links scroll to `#trending` and `#genres` on Home, going to `/` first if needed. Those section ids don't exist yet.
- Navbar has three looks (`Navbar.jsx`, `headerVariant`). On `/`, when not scrolled, it uses `overHero`: a dark gradient with light text, meant to sit over the hero. Elsewhere at the top of the page it uses `glass` (transparent with a blur). After 40px of scrolling, or when the mobile menu is open, it uses `solid`. The Home page cancels App's padding (`.hero { margin-top: -64px }` in `HomePage.module.css`) so `HeroSpotlight` sits behind the Navbar. If you remove the hero from Home, pass `transparentAtTop={false}` or the light text ends up on a light page.
- `HeroSpotlight` is the featured-film carousel, built with **Swiper** (`swiper/react` with the `EffectFade`, `Autoplay`, `Keyboard` and `A11y` modules, `rewind` rather than `loop`). It takes raw API movies (Home passes `movies.slice(0, 5)`). Its prev/next arrows and progress bars are custom controls that drive the Swiper instance (from `onSwiper`). The active bar's fill comes from the `--hero-progress` CSS variable, set in `onAutoplayTimeLeft` with no re-render. Hidden slides get `inert`. Entrance animations target Swiper's global `.swiper-slide-active` class with `:global(...)`. Autoplay is turned off when the user prefers reduced motion.
- Components that use router hooks (`Navbar`, anything with `Link` or `useLocation`) must render inside the router.
- `services/` hold the fetch functions. Pages own the loading, error and data state (`useEffect` + `useState`) and render `components/Loading` while loading.
- Data shape: `MovieCard` and `HeroSpotlight` take a **raw API movie** (`posterUrl`, `runtime`, `releaseDate`) and converts it for `FilmPoster`. `FilmPoster` uses the design's field names (`posterImage`, `heroImage`, `year`, `director`, `artTheme`) and draws generated SVG "plate" art when there's no image or it fails to load. Know which shape a component expects before passing data in.
- Global state lives in React Context, in `src/context/`. Files are camelCase: `authContext.js` holds the context and the `useAuth` hook, and `authProvider.jsx` is the provider; the watchlist files follow the same pattern. Hooks are kept in separate files because of the react-refresh lint rule. The providers wrap `<App />` in the root route's `element` in `router.jsx`, not in `main.jsx`, so they're inside the router (`WatchlistProvider` uses `useNavigate`) and `App` can read them. `WatchlistProvider` must sit inside `AuthProvider`.
- `AuthProvider` calls `GET /api/auth/me` on start-up (`checking` is true until it answers) to restore the session from the httpOnly cookie.
- `WatchlistProvider` keeps `{ userId, items }`. `items` and `loading` are worked out from `user` during render, not set in an effect (the lint rule `react-hooks/set-state-in-effect` forbids that). `toggleSave(movie)` takes the **whole raw movie**: it sends guests to `/login` with `state.from`, updates the screen before the server answers (optimistic) and undoes it on failure, treats 409 as already saved, and uses the movie id → item id map for deletes.
- `services/api.js` `request()` is the single fetch wrapper. Errors come out as `Error` with `.status` and `.fieldErrors`, because the backend uses three error shapes: `{message}`, `{error}` and `{errors:[{field,message}]}`.
- Auth forms are presentational only: `LoginForm` and `RegisterForm` take `onSubmit`, `getFieldProps(name)` (designed so react-hook-form's `register` can be passed directly), `errors` (strings or `{ message }`), `formError` and `isSubmitting`. `AuthField` spreads extra props onto `<input>`, and in React 19 `ref` passes through as a normal prop.

## Styling conventions

- One `Component/Component.jsx` with a matching `Component.module.css` per folder.
- UI libraries: `lucide-react` for icons and `swiper` for carousels. Import Swiper's base CSS (`swiper/css`, `swiper/css/effect-fade`) inside the component that uses it.
- Theme: dark mode is a `dark` class on `<html>`. Each module declares its colours as CSS custom properties on its root class, with light values by default and dark values overridden under `:global(.dark) .root`. No theme state or toggle is wired up yet. `Navbar` and `AuthLayout` accept `theme` and `onToggleTheme` props.
- Palette: ink `#141416`/`#F5F3EE`, muted `#5C5C64`/`#A1A1AA`, brass accent `#A67524`/`#E2B466`, background `#F8F7F4`/`#09090B` (light/dark).
- Fonts are loaded from Google Fonts in `index.html` and exposed as `--font-display` (Fraunces) and `--font-sans` (DM Sans) in `src/index.css`. Modules use `var(--font-display, <fallback>)`.
- Breakpoints follow Tailwind's: 640 / 768 / 1024 / 1280px. Animations respect `prefers-reduced-motion`.

## Working with this user

The user is learning and often asks to be *guided* rather than have code written ("just guide me, I'll code"). In that case, explain the steps with snippets and don't edit files. They also edit files between turns, so re-read a file before changing it.

## Git

The enclosing git repository's root is the **home directory** (`/Users/biplob`), not this project. Stage only specific paths. Never use `git add -A` or `git add .` from a parent directory.
