# FilmFolio Frontend

React and Vite client for [FilmFolio](https://github.com/mendresvon/FilmFolio), a movie watchlist app with TMDB search. The parent repo has the full project overview, architecture and engineering notes. The API is in [filmfolio-backend](https://github.com/mendresvon/filmfolio-backend).

Live at [filmfolio-mu.vercel.app](https://filmfolio-mu.vercel.app/).

## What it does

- Register and log in against the backend. The JWT is kept in `localStorage`, decoded with `jwt-decode`, and the session is cleared when the token expires.
- `/dashboard` lists the user's watchlists, where they can create, rename and delete them. `/watchlist/:id` shows one list's posters and has the movie search. Both routes redirect to login when signed out.
- Search waits until typing has paused for 500 ms (`useDebounce`), and each new term aborts the previous request with an `AbortController`. A Playwright benchmark in the parent repo measured 85.8% fewer search requests than the same build without the debounce.
- A movie is added to or removed from the list after the API confirms the change. While a change is in flight, further changes are blocked.

## Project layout

```
src/
  api/         Axios client (adds the Bearer token), auth, watchlist and search calls
  auth/        token expiry helper
  context/     AuthContext session state
  hooks/       useAuth, useDebounce
  components/  common UI, layout (header, protected route, page transitions), watchlist modals and cards
  pages/       Home, Login, Register, Dashboard, WatchlistDetail
```

## Running locally

Requires Node.js 24 (`nvm install` reads `.nvmrc`) and the [backend](https://github.com/mendresvon/filmfolio-backend) running on `http://localhost:3001`.

```bash
npm ci
npm run dev      # http://localhost:5173
npm run build
npm run lint
npm test         # node --test: colocated *.test.js files in src/api and src/auth
```

Vite proxies `/api` to `localhost:3001` in both `dev` and `preview`. To use another API, set `VITE_API_URL` (including the `/api` suffix) in `.env.local` or in the build environment.

## Deployment

Vercel builds and hosts the app. `vercel.json` rewrites non-file routes to `index.html` so client-side routes load directly. When no `VITE_API_URL` is set, a build served from `filmfolio-mu.vercel.app` calls the Cloud Run API, and any other origin calls `/api`. For Vercel preview builds, set `VITE_API_URL` to a staging API.
