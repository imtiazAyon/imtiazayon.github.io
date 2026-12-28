# Portfolio

A static site built with [Astro](https://astro.build). All pictures are pixel art drawn by the code in this repository; there are no image files apart from `public/og.png`, a screenshot of the top of the page that is shown when someone shares the link.

- `npm install`, then `npm run dev`: work on it at http://localhost:4321
- `npm run build`: build into `dist/`

Where things are:

- `src/data/site.ts`: the text that changes over time (jobs, projects, their skills, links)
- `src/pages/index.astro`: the page and the rest of the text
- `src/styles/site.css`: the styles; `--px` is the size of one art pixel
- `src/art/`: still pictures, turned into PNGs during the build. The colours are in `pix.ts`
- `src/scenes/`: moving pictures (sky, factory, pages, map, query, school, street), drawn in the browser
- `src/scripts/`: `stage.ts` runs the scenes, `main.ts` connects them to the buttons on the page

Pushing to `main` publishes it through `.github/workflows/deploy.yml`. In the repository, set Settings > Pages > Source to "GitHub Actions" once.
