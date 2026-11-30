# Viz Kit

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.

* **Live Demos:** Coming soon
* **Repository:** [bradfordjohnson/viz-kit](https://github.com/bradfordjohnson/viz-kit)

## Components

| Chart | Source | Description |
|---|---|---|
| **Raincloud** | [`src/components/raincloud.js`](./src/components/raincloud.js) | Distribution chart combining a density cloud, box plot, and jittered raw points, with horizontal and vertical orientations and hover tooltips |
| **Funnel** | [`src/components/funnel.js`](./src/components/funnel.js) | Sequential drop-off chart with smooth connector bands, step-to-step conversion callouts, and hover tooltips |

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

Key options: `value` (required), `group`, `orient` (`"horizontal"` or `"vertical"`), `densityScale` (`"shared"` or `"group"`), `bandwidth`, `colors`, `showCloud` / `showBox` / `showRain`, `seed`, `animate`. See the [full options table](#) for the rest.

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

Key options: `value` (required), `stage`, `align` (`"center"` or `"left"`), `colors`, `valueLabel`, `pctFormat`, `valueFormat`, `animate`. See the [full options table](#) for the rest.
