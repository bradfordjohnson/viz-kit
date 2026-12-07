```js
import {
  study,
  channels,
  exampleScatterChart,
  exampleBubbleScatterChart,
  exampleLogScatterChart,
} from "../charts.js";
import {scatterChart} from "../components/scatter.js";
```

# Scatter

A D3 scatter plot that doubles as a bubble chart. It supports color by series, point size by a numeric column, a least-squares trend line, log axes, and labels on the most outlying points. Use it to show how two metrics relate, such as study time and scores, spend and signups, or request volume and latency.

```js
scatterChart([...study], { x: "hours", y: "score", trend: "linear" })
```

## Usage

Pass an array of objects with one row per point. `x` and `y` (both required) name the columns on each axis. `series` colors the points, `size` turns the chart into a bubble chart (area is proportional to the value), and `label` names each point for tooltips and labels. A date column on `x` gets a UTC time axis. Rows with a missing x or y are skipped, as are non-positive values on a log axis.

```js run=false
import {scatterChart} from "viz-kit";
```

## Examples

<div class="grid grid-cols-2" style="grid-auto-rows: auto;">
  <div class="card">
    <h2>Trend line</h2>
    <h3>Hours studied vs exam score</h3>
    ${exampleScatterChart()}

  </div>
  <div class="card">
    <h2>Bubbles</h2>
    <h3>Spend vs signups, sized by revenue, labeled outliers</h3>
    ${exampleBubbleScatterChart()}

  </div>
  <div class="card">
    <h2>Log axes</h2>
    <h3>Request volume vs p95 latency, with a trend line</h3>
    ${exampleLogScatterChart()}
    
  </div>
</div>

## Reading the chart

- **Hover:** the tooltip snaps to the nearest point, so small points are easy to reach.
- **Bubbles:** size is mapped by area, not radius, so a point with twice the value has twice the area.
- **Trend line:** one dashed line per series. On a log axis it is fitted in log space, so it stays a straight line on the log-log plot.
- **Labels:** `showLabels: 4` labels the 4 points furthest from the center of the cloud. Labels that would overlap are nudged apart, and `true` labels every point.

## Options

| Option | Default | Description |
|---|---|---|
| `x` | required | Name of the column on the horizontal axis (number, Date, or date string). Throws an error listing available columns if not found |
| `y` | required | Name of the numeric column on the vertical axis. Throws the same error if not found |
| `series` | `null` | Name of the dimension column that colors the points. Omit for a single color |
| `size` | `null` | Name of the numeric column that sizes the points (bubble chart) |
| `label` | `null` | Name of the column that names each point, used in tooltips and point labels |
| `showLabels` | `false` | `false`, `true` (label every point), or a number N (label only the N most outlying points). Needs `label` |
| `trend` | `null` | `"linear"` draws a least-squares line per series |
| `xScale` | `"linear"` | `"linear"` or `"log"`. Ignored when x is a date |
| `yScale` | `"linear"` | `"linear"` or `"log"` |
| `xDomain` | `null` | `[min, max]` for the x axis; defaults to the nice'd data extent |
| `yDomain` | `null` | `[min, max]` for the y axis; defaults to the nice'd data extent |
| `xLabel` | `""` | Title for the x axis, shown bottom right |
| `yLabel` | `""` | Title for the y axis, shown top left |
| `radius` | `4` | Point radius in px when there is no `size` column |
| `sizeRange` | `[3, 18]` | `[min, max]` point radius in px when sizing by a column |
| `colors` | 5 built-in | Series colors (or point color without `series`), repeats if there are more series |
| `pointOpacity` | `0.7` | Point fill opacity, so overlapping points stay visible |
| `legend` | `"top"` | `"top"` or `null`. Only applies with `series` |
| `showGrid` | `true` | Gridlines in both directions |
| `gridOpacity` | `0.1` | Gridline opacity |
| `xFormat` | `null` | Format for x ticks and tooltips. `null` uses the scale's default for ticks and `%b %-d, %Y` for dates |
| `yFormat` | `d3.format(",.2~f")` | Number format for y ticks and tooltips |
| `sizeFormat` | `d3.format(",.2~f")` | Number format for the size value in tooltips |
| `width` | `900` | Chart width in px (scales to container) |
| `height` | `480` | Chart height in px |
| `margin` | `{top: 44, right: 24, bottom: 44, left: 56}` | Partial override, e.g. `{right: 80}`. `top` is 28 without a legend |
| `animate` | `true` | Grow the points and fade in the trend lines and labels on load |
| `duration` | `700` | Point animation duration in ms |