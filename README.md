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