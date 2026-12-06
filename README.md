# Viz Kit

[![Deploy](https://github.com/bradfordjohnson/viz-kit/actions/workflows/deploy.yml/badge.svg)](https://github.com/bradfordjohnson/viz-kit/actions/workflows/deploy.yml)
[![Update README](https://github.com/bradfordjohnson/viz-kit/actions/workflows/readme.yml/badge.svg)](https://github.com/bradfordjohnson/viz-kit/actions/workflows/readme.yml)

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.

* **Live Demos:** [viz-kit.fordjohnson.com](https://viz-kit.fordjohnson.com/)
* **Repository:** [bradfordjohnson/viz-kit](https://github.com/bradfordjohnson/viz-kit)

## Install

```sh
npm install github:bradfordjohnson/viz-kit
```

```js
import { barChart } from "viz-kit";
// or: import { barChart } from "viz-kit/bar";
```

## Components

| Chart | Source | Description |
|---|---|---|
| **[Raincloud](#raincloud)** | [`src/components/raincloud.js`](./src/components/raincloud.js) | Distribution chart combining a density cloud, box plot, and jittered raw points, with horizontal and vertical orientations and hover tooltips |
| **[Funnel](#funnel)** | [`src/components/funnel.js`](./src/components/funnel.js) | Sequential drop-off chart with smooth connector bands, step-to-step conversion callouts, and hover tooltips |
| **[Bar](#bar)** | [`src/components/bar.js`](./src/components/bar.js) | Simple, stacked, grouped, and 100% stacked bars in either orientation, with totals, in-segment labels, and hover tooltips |
| **[Line](#line)** | [`src/components/line.js`](./src/components/line.js) | Time-series and trend chart with multiple series, optional area fill, direct end labels, and a shared hover tooltip |
| **[Treemap](#treemap)** | [`src/components/treemap.js`](./src/components/treemap.js) | Part-to-whole chart with optional nested groups, color by group, name, or value, and hover tooltips with shares of total and of group |
| **[Scatter](#scatter)** | [`src/components/scatter.js`](./src/components/scatter.js) | Scatter and bubble chart with color by series, size by value, trend lines, log axes, outlier labels, and nearest-point hover |
| **[Heatmap](#heatmap)** | [`src/components/heatmap.js`](./src/components/heatmap.js) | Grid of cells colored by a metric, with sequential and diverging scales, a color legend, and support for empty cells like cohort triangles |
| **[Sankey](#sankey)** | [`src/components/sankey.js`](./src/components/sankey.js) | Flow diagram from a links table or from per-path rows, with gradient flows, hover highlighting, and shares in tooltips. Requires `d3-sankey` |
| **[Waterfall](#waterfall)** | [`src/components/waterfall.js`](./src/components/waterfall.js) | Bridge chart that breaks a change into its parts, with running totals, subtotals, dashed connectors, zero crossing, and either orientation |

### Raincloud

![Raincloud visual](./examples/raincloud-example.svg)

### Funnel

![Funnel visual](./examples/funnel-example.svg)

### Bar

![Bar visual](./examples/bar-example.svg)

### Line

![Line visual](./examples/line-example.svg)

### Treemap

![Treemap visual](./examples/treemap-example.svg)

### Scatter

![Scatter visual](./examples/scatter-example.svg)

### Heatmap

![Heatmap visual](./examples/heatmap-example.svg)

### Sankey

![Sankey visual](./examples/sankey-example.svg)

### Waterfall

![Waterfall visual](./examples/waterfall-example.svg)
