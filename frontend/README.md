# CineVerse Frontend

Responsive Next.js App Router frontend and installable Progressive Web App (PWA) for the movie recommendation project. This lives in `frontend/` so the original Colab notebook and root README remain untouched.

## Run locally

Requirements: Node.js 20.9+.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Install on Android

1. Deploy the frontend to an HTTPS host when ready (for example, Vercel); PWA installation and service workers require HTTPS outside localhost.
2. Open the deployed site in Chrome on Android.
3. Use Chrome's menu and choose **Install app** or **Add to Home screen** (wording varies by version).
4. If the browser supports the install prompt, CineVerse may also show an **Install CineVerse** button.

## PWA features

- Web app manifest with standalone display mode and dark/gold theme.
- App icon and mobile viewport settings.
- Service worker registration over HTTPS.
- Basic offline fallback page for navigation when network access is unavailable.
- Responsive mobile UI and browser install prompt where supported.

## Current demo features

- Movie search and genre filters.
- Movie details modal with synopsis and clearly labelled sample recap text.
- Local in-memory watchlist (resets on refresh).
- Trailer search links to YouTube.

## Important limitations

- The titles, ratings, synopsis and recaps are sample/demo content; they are not fetched from TMDB and are not outputs from the Python recommender.
- The existing notebook/model is not connected yet.
- Full-film playback is not provided. A future version can link to licensed streaming providers or embed authorized playback.
- Poster artwork uses remote Unsplash imagery as atmospheric placeholders, not official movie posters.
- Watchlist state is frontend-only and resets when the page reloads.
- This PWA setup has not yet been tested on a physical Android device or audited with Lighthouse. SVG icon support varies across installation contexts; if required by a target browser, add 192×192 and 512×512 PNG icons before release.

## Deploying later

When ready, create a Vercel project connected to this repository and set **Root Directory** to `frontend`. The site has not been deployed as part of this change.
