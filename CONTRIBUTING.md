# Contributing to `viz-kit`

## Add a New Chart

*(The steps below use `<slug>` as the short lowercase chart name, for example `radar`.)*

### 1. Create the chart component
1. Create a file named `src/components/<slug>.js`.
2. Import D3 with `import * as d3 from "npm:d3";`.
3. Export your chart function (for example, `export function radarChart(data, options)`).
4. **Do not** edit `scripts/build-lib.js` or `package.json` for a new chart.
   *(Note: Only edit `package.json` if the new chart needs a new external npm package.)*

### 2. Add the card example
1. Open `src/charts.js`.
2. Import your chart function from `./components/<slug>.js`.
3. Export an example function (for example, `export function exampleRadarChart()`).

### 3. Add the documentation page and preview image
1. Create a file named `src/charts/<slug>.md` for the chart documentation page.
2. Save the preview SVG image as `examples/<slug>-example.svg`.

### 4. Register the chart
1. Open `src/pages.js`.
2. Add one object to `pages` with `name`, `path` (`/charts/<slug>`), `example` (the export name from `src/charts.js`), and `description`.
3. **Do not** edit `observablehq.config.js` or `src/index.md`. Both files read from `src/pages.js` automatically.

### 5. Handle `README.md`
1. **Do not** edit `README.md` by hand.
2. To preview the updated `README.md` locally, run:
   ```sh
   npm run readme
   ```
3. To change the static header, install text, or layout of `README.md`, edit `scripts/generate-readme.js`.
4. When you push `src/pages.js` to `master`, `.github/workflows/readme.yml` generates and commits `README.md` automatically.

### 6. Verify and push
1. Add variation cases for the new chart in `test/charts.test.js`.
2. Run the tests and site build locally:
   ```sh
   npm test && npm run build
   ```
3. Confirm that all tests pass and zero errors occur.
4. Commit your files and push to `master`.

---

## Test the `viz-kit` Package in a New Repository

### 1. Make the test repository
1. Open your terminal.
2. Make a new directory and go to it:
   ```sh
   mkdir viz-kit-mvp-test && cd viz-kit-mvp-test
   ```
3. Make a `package.json` file and set the module type to `module`:
   ```sh
   npm init -y && npm pkg set type=module
   ```

### 2. Install the package and a local server
1. Install `viz-kit` from GitHub:
   ```sh
   npm install github:bradfordjohnson/viz-kit
   ```
2. Install `vite` as a development dependency:
   ```sh
   npm install -D vite
   ```

### 3. Create the test files
1. Create a file named `index.html` in `viz-kit-mvp-test`.
2. Put this code in `index.html`:
   ```html
   <!doctype html>
   <html lang="en">
     <head>
       <meta charset="UTF-8" />
       <title>viz-kit MVP Test</title>
     </head>
     <body>
       <div id="app"></div>
       <script type="module" src="/main.js"></script>
     </body>
   </html>
   ```
3. Create a file named `main.js` in `viz-kit-mvp-test`.
4. Put this code in `main.js`:
   ```js
   import { barChart } from "viz-kit/bar";

   const data = [
     { category: "Direct", value: 120 },
     { category: "Search", value: 240 },
     { category: "Social", value: 90 }
   ];

   const chart = barChart(data, {
     category: "category",
     value: "value",
     axisLabel: "Visits"
   });

   document.querySelector("#app").append(chart);
   ```

### 4. Start the server and examine the visual
1. Start the `vite` server:
   ```sh
   npx vite
   ```
2. Open the local URL shown in the terminal (for example, `http://localhost:5173`) in your browser.
3. Confirm these items on the page:
   - The page shows three vertical bars (`Direct`, `Search`, `Social`).
   - Moving the pointer over a bar shows the tooltip.
   - The browser console shows zero errors.

### 5. Clean up
1. Press `Ctrl + C` in the terminal to stop the `vite` server.
2. Remove the test directory when finished:
   ```sh
   cd .. && rm -rf viz-kit-mvp-test
   ```
