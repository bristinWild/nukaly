# Nukaly website

React, Astryx components with a custom Nukaly theme, and two Hairline drawings (the tower in the hero, the staircase in the busywork section; both in src/figure, with belt.js kept as an earlier version of the staircase).

- `npm install`, then `npm run dev` to work on it and `npm run build` to make `dist/`, which any static host can serve.
- Words: `src/content.ts` and `src/App.tsx`. Colors and type: `src/theme/nukaly.ts`. Layout: `src/site.css`.
- **Before launch:** set `links.booking` in `src/content.ts` to a calendar link, and set `VITE_ASSESSMENT_ENDPOINT` to the assessment server's `/api/start` address (it takes `{name, email, website, title}` and answers `{"next": "…"}` or `{"error": "…"}`). Until then the form shows an example link and says nothing was saved.
