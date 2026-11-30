# Viz Kit

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my Observable notebooks and projects.


## Raincloud

A D3 raincloud plot that shows a distribution three ways at once: a smoothed density cloud, a box plot with whiskers, and the raw observations as jittered "rain". It is useful for comparing distributions across groups, such as session length by device, latency by region, or scores by cohort, without hiding the shape or the sample size behind a single summary statistic.

```js
raincloudChart([...sessions], { group: "device", value: "minutes" })
```

### Usage

Pass an array of objects with one row per observation. `value` (required) names the metric column, and `group` names the dimension column that gets one cloud per distinct value. Omit `group` to draw a single cloud. The density, quartiles, whiskers, mean and `n` are all derived for you.

```js echo
import {raincloudChart} from "./components/raincloud.js";
```

```js echo
const rand = d3.randomNormal.source(d3.randomLcg(7));

const spec = [
  {device: "Desktop", n: 120, mu: 8.5, sd: 3.2},
  {device: "Mobile",  n: 160, mu: 4.2, sd: 2.1},
  {device: "Tablet",  n:  70, mu: 6.0, sd: 2.6}
];

const sessions = spec.flatMap(({device, n, mu, sd}) => {
  const draw = rand(mu, sd);
  return d3.range(n).map(() => ({
    device,
    minutes: Math.max(0.2, draw())   // no negative session lengths
  }));
});
```

### Examples

<div class="grid grid-cols-2">
  <div class="card">
    <h2>Horizontal</h2>
    <h3>Default orientation</h3>
    ${raincloudChart(sessions, {
      group: "device",
      value: "minutes",
      valueLabel: "min",
      axisLabel: "Session length (minutes) →",
      width: 460,
      cloudHeight: 60,
      rainHeight: 30,
      gap: 20,
      margin: {left: 90}
    })}
  </div>
  <div class="card">
    <h2>Vertical</h2>
    <h3>Columns instead of rows</h3>
    ${raincloudChart(sessions, {
      group: "device",
      value: "minutes",
      valueLabel: "min",
      axisLabel: "Session length (minutes) ↑",
      orient: "vertical",
      height: 360,
      cloudHeight: 60,
      rainHeight: 30,
      gap: 20
    })}
  </div>
  <div class="card">
    <h2>Single cloud</h2>
    <h3>No group</h3>
    ${raincloudChart(sessions, {
      value: "minutes",
      valueLabel: "min",
      axisLabel: "Session length (minutes) →",
      width: 460,
      cloudHeight: 60,
      rainHeight: 30,
      margin: {left: 24}
    })}
  </div>
  <div class="card">
    <h2>Group-scaled, no rain</h2>
    <h3>Fixed bandwidth</h3>
    ${raincloudChart(sessions, {
      group: "device",
      value: "minutes",
      densityScale: "group",
      bandwidth: 0.6,
      showRain: false,
      colors: ["#6366f1", "#8b5cf6", "#ec4899"],
      width: 460,
      cloudHeight: 60,
      gap: 20,
      margin: {left: 90}
    })}
  </div>
</div>

### Reading the chart

- **Cloud:** a kernel density estimate of the values. Taller means more observations near that value.
- **Box:** the shaded bar spans the interquartile range (Q1 to Q3), the light line inside it marks the median, and the whiskers reach the furthest points within 1.5 × IQR.
- **Rain:** one dot per observation, jittered across its strip so overlapping values stay visible.
- **Tooltips:** hover a cloud or box for `n`, median, mean and IQR, or a dot for its exact value.

### Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column plotted on the value axis. Throws an error listing available columns if not found |
| `group` | `null` | Name of the dimension column, one cloud per distinct value. Omit for a single cloud. Throws the same error if not found |
| `orient` | `"horizontal"` | `"horizontal"` or `"vertical"`. Throws an error for any other value |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `axisLabel` | `""` | Title for the value axis |
| `domain` | `null` | `[min, max]` for the value axis; defaults to the nice'd data extent |
| `bandwidth` | `null` | KDE bandwidth; `null` uses Silverman's rule per group |
| `densityScale` | `"shared"` | `"shared"` keeps cloud areas comparable across groups; `"group"` fills each cloud's full thickness |
| `colors` | 5 built-in | Group colors, repeats if there are more groups |
| `cloudOpacity` | `0.55` | Cloud fill opacity |
| `pointRadius` | `3` | Rain point radius in px |
| `pointOpacity` | `0.6` | Rain point opacity |
| `seed` | `42` | Seed for the jitter, so the rain is identical on every render |
| `showCloud` | `true` | Toggle the density cloud |
| `showBox` | `true` | Toggle the box plot |
| `showRain` | `true` | Toggle the jittered points |
| `valueFormat` | `d3.format(",.1~f")` | Number format for ticks and tooltips |
| `width` | `900` | Chart width in px, horizontal mode (scales to container) |
| `height` | `480` | Chart height in px, vertical mode. In vertical mode the width comes from the number of groups |
| `cloudHeight` | `90` | Max thickness of each cloud, perpendicular to the value axis |
| `boxHeight` | `14` | Thickness of each box |
| `rainHeight` | `44` | Thickness of the point strip |
| `sectionGap` | `8` | Space between cloud, box and rain |
| `gap` | `36` | Space between groups |
| `margin` | horizontal: `{top: 16, right: 24, bottom: 44, left: 140}`<br>vertical: `{top: 28, right: 24, bottom: 56, left: 56}` | Partial override, e.g. `{left: 200}` keeps the other sides at their defaults. Horizontal `left` leaves room for group labels; vertical `bottom` does |
| `animate` | `true` | Animate on load |
| `duration` | `700` | Cloud animation duration in ms |

## Funnel

A D3 funnel chart that visualizes sequential drop-off across ordered stages-commonly used for product onboarding, checkout flows, and marketing or sales pipelines.

```js
funnelChart([...funnel], { value: "users", align: "center" })
```

### Usage

Pass an array of objects ordered top to bottom, with one row per stage. `stage` sets the metric label, and `value` (required) specifies the metric that sizes each bar.

```js echo
import {funnelChart} from "./components/funnel.js";
```

```js echo
const funnel = [
  {stage: "Visits", users: 10000},
  {stage: "Signups", users: 3400},
  {stage: "Activations", users: 1450},
  {stage: "Purchases", users: 520}
];
```

### Examples

<div class="grid grid-cols-2">
  <div class="card">
    <h2>Left-aligned</h2>
    <h3>Percentages line up in one column</h3>
    ${funnelChart([...funnel], {
      value: "users",
      align: "left",
      width: 460,
      barHeight: 40,
      gap: 36,
      margin: {top: 16, right: 110, bottom: 16, left: 16}
    })}
  </div>
  <div class="card">
    <h2>Custom colors</h2>
    <h3>With a tooltip unit</h3>
    ${funnelChart([...funnel], {
      value: "users",
      valueLabel: "users",
      colors: ["#6366f1", "#8b5cf6", "#ec4899"],
      width: 460,
      barHeight: 40,
      gap: 36,
      margin: {top: 16, right: 110, bottom: 16, left: 16}
    })}
  </div>
</div>

### Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column that sizes the bars |
| `stage` | `"stage"` | Name of the dimension column that labels each step. Throws an error listing available columns if not found |
| `align` | `"center"` | `"center"` or `"left"`. When `"left"`, step-to-step percentages line up in a single column |
| `colors` | 5 built-in | Bar colors, repeats if there are more stages |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `bandColor` | `"#eeeeee"` | Connector fill |
| `bandOpacity` | `1` | Connector opacity |
| `pctFormat` | `d3.format(".0%")` | Step-to-step % format |
| `valueFormat` | `d3.format(",")` | Volume format |
| `width` | `900` | Chart width in px (scales to container) |
| `barHeight` | `56` | Height of each bar in px |
| `gap` | `44` | Vertical space between bars, holds the connector and % label |
| `margin` | `{top: 16, right: 200, bottom: 16, left: 16}` | Chart margins; `right` leaves room for the labels |
| `animate` | `true` | Animate on load |
| `duration` | `700` | Bar animation duration in ms |
