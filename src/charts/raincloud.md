```js
import {
  exampleRaincloudChart,
  exampleVerticalRaincloudChart,
  exampleSoloRaincloudChart,
  exampleDryRaincloudChart
} from "../charts.js";
```

# Raincloud

A D3 raincloud plot that shows a distribution three ways at once: a smoothed density cloud, a box plot with whiskers, and the raw observations as jittered "rain". It is useful for comparing distributions across groups, such as session length by device, latency by region, or scores by cohort, without hiding the shape or the sample size behind a single summary statistic.

```js
exampleRaincloudChart()
```

## Usage

Pass an array of objects with one row per observation. `value` (required) names the metric column, and `group` names the dimension column that gets one cloud per distinct value. Omit `group` to draw a single cloud. The density, quartiles, whiskers, mean and `n` are all derived for you.

```js run=false
import {raincloudChart} from "viz-kit";
```

## Examples

<div class="grid grid-cols-2" style="grid-auto-rows: auto;">
  <div class="card">
    <h2>Vertical</h2>
    <h3>Columns instead of rows</h3>
    ${exampleVerticalRaincloudChart()}

  </div>
  <div class="card">
    <h2>Single cloud</h2>
    <h3>No group</h3>
    ${exampleSoloRaincloudChart()}

  </div>
  <div class="card">
    <h2>Group-scaled, no rain</h2>
    <h3>Fixed bandwidth</h3>
    ${exampleDryRaincloudChart()}

  </div>
</div>

## Reading the chart

- **Cloud:** a kernel density estimate of the values. Taller means more observations near that value.
- **Box:** the shaded bar spans the interquartile range (Q1 to Q3), the light line inside it marks the median, and the whiskers reach the furthest points within 1.5 × IQR.
- **Rain:** one dot per observation, jittered across its strip so overlapping values stay visible.
- **Tooltips:** hover a cloud or box for `n`, median, mean and IQR, or a dot for its exact value.

## Options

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