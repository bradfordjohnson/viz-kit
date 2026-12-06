# Viz Kit

[![Deploy](https://github.com/bradfordjohnson/viz-kit/actions/workflows/deploy.yml/badge.svg)](https://github.com/bradfordjohnson/viz-kit/actions/workflows/deploy.yml)

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.

* **Live Demos:** [viz-kit.fordjohnson.com](https://viz-kit.fordjohnson.com/)
* **Repository:** [bradfordjohnson/viz-kit](https://github.com/bradfordjohnson/viz-kit)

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

Compares distributions across groups by showing the smoothed shape, the quartile summary, and every observation in one view.

![Raincloud visual](./examples/raincloud-example.svg)


```js
import {raincloudChart} from "./components/raincloud.js";

raincloudChart(sessions, {
  group: "device",
  value: "minutes",
  valueLabel: "min",
  axisLabel: "Session length (minutes) →"
})
```

Key options: `value` (required), `group`, `orient` (`"horizontal"` or `"vertical"`), `densityScale` (`"shared"` or `"group"`), `bandwidth`, `colors`, `showCloud` / `showBox` / `showRain`, `seed`, `animate`.

### Funnel

Sequential drop-off across ordered stages, commonly used for onboarding, checkout flows, and sales pipelines.

![Funnel visual](./examples/funnel-example.svg)

```js
import {funnelChart} from "./components/funnel.js";

funnelChart(funnel, {value: "users", align: "left"})
```

Key options: `value` (required), `stage`, `align` (`"center"` or `"left"`), `colors`, `valueLabel`, `pctFormat`, `valueFormat`, `animate`.

### Bar

Category comparisons and composition, with stacked, grouped, and 100% stacked variations.

![Stacked bar visual](./examples/bar-example.svg)

```js
import {barChart} from "./components/bar.js";

barChart(revenue, {category: "quarter", value: "revenue", series: "channel", mode: "stacked"})
```

Key options: `value` (required), `category`, `series`, `mode` (`"stacked"`, `"grouped"`, or `"percent"`), `orient`, `sort`, `colors`, `showValues`, `showTotals`, `animate`.

### Line

Trends over time or any ordered axis, with one or many series.

Multi-series line
![Line visual](./examples/line-example.svg)

```js
import {lineChart} from "./components/line.js";

lineChart(traffic, {x: "week", value: "sessions", series: "channel", legend: "end"})
```

Key options: `value` (required), `x`, `series`, `curve` (`"linear"`, `"monotone"`, `"natural"`, or `"step"`), `area`, `zero`, `legend` (`"top"` or `"end"`), `colors`, `showPoints`, `animate`.

## Treemap

Part-to-whole across many categories, with optional nesting into labeled groups.

Grouped treemap
![Treemap visual](./examples/treemap-example.svg)


```js
import {treemapChart} from "./components/treemap.js";

treemapChart(spend, {name: "service", value: "cost", group: "team"})
```

Key options: `value` (required), `name`, `group` (a column name or an array for deeper nesting), `colorBy` (`"group"`, `"name"`, or `"value"`), `tile`, `sort`, `colors`, `gap`, `radius`, `showLabels`, `animate`.

## Scatter

How two metrics relate, with optional color, size, and trend lines.

Scatter with trend line
![Scatter visual](./examples/scatter-example.svg)

```js
import {scatterChart} from "./components/scatter.js";

scatterChart(channels, {x: "spend", y: "signups", series: "type", size: "revenue", label: "channel", showLabels: 4})
```

Key options: `x` and `y` (both required), `series`, `size`, `label`, `showLabels` (`true` or a number for the N most outlying), `trend`, `xScale` / `yScale` (`"linear"` or `"log"`), `colors`, `animate`.

## Heatmap

A grid of cells colored by a metric, for cohort retention, activity patterns, and correlation matrices.

Cohort retention
![Heatmap visual](./examples/heatmap-example.svg)

```js
import {heatmapChart} from "./components/heatmap.js";

heatmapChart(cohortRetention, {x: "week", y: "cohort", value: "retained", valueFormat: d3.format(".0%")})
```

Key options: `value` (required), `x`, `y`, `xOrder` / `yOrder`, `scale` (`"sequential"` or `"diverging"`), `domain`, `midpoint`, `aggregate`, `colors`, `showValues`, `animate`.

## Sankey

How a quantity flows between stages, from either a links table or one row per path.

Links with gradient flows
![Sankey visual](./examples/sankey-example.svg)

```js
import {sankeyChart} from "./components/sankey.js";

sankeyChart(signupFlow, {source: "source", target: "target", value: "users"})
sankeyChart(journeys, {value: "users", steps: ["channel", "landing", "outcome", "plan"]})
```

Needs `d3-sankey` (`npm install d3-sankey`). Key options: `value` (required), `source` / `target` or `steps`, `align`, `colorBy` (`"node"` or `"layer"`), `linkColor` (`"gradient"`, `"source"`, `"target"`, or `"neutral"`), `colors`, `animate`.

## Waterfall

What moved a number and by how much: revenue bridges, profit walks, variance breakdowns, and cash flow.

Revenue bridge
![Waterfall visual](./examples/waterfall-example.svg)

```js
import {waterfallChart} from "./components/waterfall.js";

waterfallChart(mrrBridge, {category: "step", value: "change", total: "start", endLabel: "Ending MRR"})
```

Key options: `value` (required), `category`, `total` (a column marking starting levels and subtotals), `endLabel`, `orient`, `colors` (`[total, increase, decrease]`), `domain`, `animate`.