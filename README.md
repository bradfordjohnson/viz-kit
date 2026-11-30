# Viz Kit

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.

* **Live Demos:** Coming soon
* **Repository:** [bradfordjohnson/viz-kit](https://github.com/bradfordjohnson/viz-kit)

## Components

| Chart | Source | Description |
|---|---|---|
| **Raincloud** | [`src/components/raincloud.js`](./src/components/raincloud.js) | Distribution chart combining a density cloud, box plot, and jittered raw points, with horizontal and vertical orientations and hover tooltips |
| **Funnel** | [`src/components/funnel.js`](./src/components/funnel.js) | Sequential drop-off chart with smooth connector bands, step-to-step conversion callouts, and hover tooltips |
| **Bar** | [`src/components/bar.js`](./src/components/bar.js) | Simple, stacked, grouped, and 100% stacked bars in either orientation, with totals, in-segment labels, and hover tooltips |

## Raincloud

Compares distributions across groups by showing the smoothed shape, the quartile summary, and every observation in one view.

Horizontal raincloud
![Raincloud visual](./examples/raincloud-example.svg)

Vertical raincloud
![Vertical raincloud visual](./examples/raincloud-example-vertical.svg)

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

## Funnel

Sequential drop-off across ordered stages, commonly used for onboarding, checkout flows, and sales pipelines.

Centered funnel
![Funnel visual](./examples/funnel-example.svg)

Left-aligned funnel
![Left-aligned funnel visual](./examples/funnel-example-left-aligned.svg)

```js
import {funnelChart} from "./components/funnel.js";

funnelChart(funnel, {value: "users", align: "left"})
```

Key options: `value` (required), `stage`, `align` (`"center"` or `"left"`), `colors`, `valueLabel`, `pctFormat`, `valueFormat`, `animate`.

## Bar

Category comparisons and composition, with stacked, grouped, and 100% stacked variations.

Stacked bar
![Stacked bar visual](./examples/bar-example-stacked.svg)

Grouped bar
![Grouped bar visual](./examples/bar-example-grouped.svg)

100% stacked bar
![100% stacked bar visual](./examples/bar-example-percent.svg)

```js
import {barChart} from "./components/bar.js";

barChart(revenue, {category: "quarter", value: "revenue", series: "channel", mode: "stacked"})
```

Key options: `value` (required), `category`, `series`, `mode` (`"stacked"`, `"grouped"`, or `"percent"`), `orient`, `sort`, `colors`, `showValues`, `showTotals`, `animate`.
