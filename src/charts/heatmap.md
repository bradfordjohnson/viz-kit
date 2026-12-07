```js
import {
  cohortRetention,
  exampleHeatmapChart,
  exampleHourlyHeatmapChart,
  exampleCorrelationHeatmapChart
} from "../charts.js";
import {heatmapChart} from "../components/heatmap.js";
```

# Heatmap

A D3 heatmap that colors a grid of cells by a metric. It supports sequential and diverging color scales, a color legend, value labels inside the cells, and empty cells, so triangular layouts like cohort retention tables work as they are. Use it for cohort retention, activity by weekday and hour, and correlation matrices.

```js
heatmapChart([...cohortRetention], { x: "week", y: "cohort", value: "retained" })
```

## Usage

Pass an array of objects with one row per cell. `x` and `y` name the columns whose distinct values become the grid's columns and rows, and `value` (required) names the metric that colors each cell. Combinations with no row stay empty. Rows that share a cell are combined with `aggregate`.

```js run=false
import {heatmapChart} from "viz-kit";
```

## Examples

<div class="grid grid-cols-2" style="grid-auto-rows: auto;">
  <div class="card">
    <h2>Cohort retention</h2>
    <h3>A triangle: newer cohorts have fewer weeks</h3>
    ${exampleHeatmapChart()}

  </div>
  <div class="card">
    <h2>Activity by hour</h2>
    <h3>Sessions by weekday and hour, custom color</h3>
    ${exampleHourlyHeatmapChart()}
    
  </div>
  <div class="card">
    <h2>Correlation matrix</h2>
    <h3>Diverging scale centered on zero</h3>
    ${exampleCorrelationHeatmapChart()}

  </div>
</div>

## Reading the chart

- **Sequential scale:** cells shade from light to `colors[0]`, so a single color is all it needs.
- **Diverging scale:** `colors[0]` marks values below the midpoint and `colors[1]` values above it, with a neutral color at the midpoint. The default domain is symmetric around the midpoint, so equal distances get equal intensities. Pass `domain: [-1, 1]` to fix it.
- **Values:** numbers appear in the cells only if the widest one fits, so a chart never shows a scattering of stray values. Hover always shows the exact number.
- **Axis labels:** the row label margin is sized to the longest label. When column labels would collide, every other (or every third) one is shown.

## Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column that colors the cells. Throws an error listing available columns if not found |
| `x` | `"x"` | Name of the column whose values become the columns. Throws the same error if not found |
| `y` | `"y"` | Name of the column whose values become the rows. Throws the same error if not found |
| `xOrder` | `null` | Array that fixes the column order; values not listed follow in data order |
| `yOrder` | `null` | Array that fixes the row order |
| `aggregate` | `"sum"` | `"sum"` or `"mean"`, for rows that share a cell |
| `scale` | `"sequential"` | `"sequential"` or `"diverging"` |
| `domain` | `null` | `[min, max]` for the color scale; defaults to the data extent (symmetric around `midpoint` when diverging) |
| `midpoint` | `0` | Diverging only: the value that gets the neutral color |
| `colors` | 5 built-in | Sequential: shading runs from light to `colors[0]`. Diverging: `colors[0]` below the midpoint, `colors[1]` above |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `xLabel` | `""` | Title for the x axis, shown bottom right |
| `yLabel` | `""` | Title above the row labels |
| `showValues` | `true` | Value inside each cell, hidden for all cells if the widest doesn't fit |
| `showLegend` | `true` | Color scale legend above the grid |
| `valueFormat` | `d3.format(",.2~f")` | Number format for cell labels, the legend, and tooltips |
| `padding` | `0.08` | Space between cells, as a fraction of the cell |
| `radius` | `3` | Cell corner radius |
| `width` | `900` | Chart width in px (scales to container) |
| `height` | `null` | Chart height in px. `null` derives it from `cellHeight` and the number of rows |
| `cellHeight` | `32` | Row height in px when `height` is `null` |
| `margin` | `{top: 44, right: 16, bottom: 36, left: auto}` | Partial override, e.g. `{left: 120}`. `top` is 28 without a legend, and `left` is sized to the row labels (at least 48) |
| `animate` | `true` | Fade the cells in as a diagonal wave on load |
| `duration` | `400` | Cell fade duration in ms |