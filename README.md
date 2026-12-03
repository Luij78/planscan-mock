# PlanScan (mock)

Live demo: **https://luij78.github.io/planscan-mock/**

This is a clickable demo of a “scan a home → get a floor plan” app, inspired by the CubiCasa workflow. **It is a demo mock and is not affiliated with CubiCasa.** All data is fictional. Nothing is scanned, sent, or charged.

## Screens

- Properties dashboard
- Simulated room-by-room scan
- Package / order flow
- Floor plan viewer (2D / 3D, dimensions, sq ft / GLA, eXp branding)
- PNG / JPG / SVG / PDF export
- Settings

Screenshots are in `screenshots-shots/`.

## Stack

Vite + React. Source is in `src/`. Routing uses the URL hash (for example `/#/plans`), so the app works under the GitHub Pages subpath `/planscan-mock/`.

## Run locally

```bash
npm install
npx vite build
npx vite preview --host 127.0.0.1 --port 8080 --strictPort
```

Or `./start.sh`, which serves `127.0.0.1:8080` and tries to open a Cloudflare quick tunnel (URL is printed and written to `tunnel.log`).

Built output goes to `site/` (`npx vite build`). The `base` path is `/planscan-mock/` so assets resolve on GitHub Pages. The live site is published from the `gh-pages` branch.

## License / affiliation

Independent demo. Not affiliated with, endorsed by, or associated with CubiCasa.
