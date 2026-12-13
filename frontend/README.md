# CineVerse Frontend

Responsive Next.js App Router frontend for the movie recommendation project. This lives in `frontend/` so the original Colab notebook and root README remain untouched.

## Run locally

Requirements: Node.js 20.9+.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Current demo features

- Responsive desktop, tablet, and mobile layout.
- Movie search and genre filters.
- Movie details modal with synopsis and clearly labelled sample recap text.
- Local in-memory watchlist (resets on refresh).
- Trailer search links to YouTube.
- Keyboard-focus styles and reduced-motion support.

## Important limitations

- The titles, ratings, synopsis and recaps are sample/demo content; they are not fetched from TMDB and are not outputs from the Python recommender.
- The existing notebook/model is not connected yet.
- Full-film playback is not provided. A future version can link to licensed streaming providers or embed authorized playback.
- Poster artwork uses remote Unsplash imagery as atmospheric placeholders, not official movie posters.
- Search/filter/watchlist state is frontend-only and resets when the page reloads.

## Deploying later

When ready, create a Vercel project connected to this repository and set **Root Directory** to `frontend`. Do not deploy until the frontend has been reviewed and tested.
