```js
import {
  exampleLineChart,
  exampleDirectLabelLineChart,
  exampleSmoothLineChart,
  exampleStepsLineChart,
  exampleNumericAxisXLineChart,
  exampleCustomColorLineChart
} from "../charts.js";
```

# Line

A D3 line chart for trends over time or any ordered numeric axis. It supports multiple series, optional area fills, direct end labels, and a shared hover tooltip that reads every line at once.

```js
exampleLineChart()
```

## Usage

Pass an array of objects with one row per point (or per point and series). `x` names the horizontal column and `value` (required) names the metric. `series` optionally draws one line per distinct value. Dates (or date strings) get a UTC time axis, and numbers get a linear axis. Missing values leave a gap in the line.



```js run=false
import {lineChart} from "viz-kit";
```


## Examples

<div class="grid grid-cols-2" style="grid-auto-rows: auto;">
  <div class="card">
    <h2>End labels</h2>
    <h3>Direct labels instead of a legend</h3>
    ${exampleDirectLabelLineChart()}

  </div>
  <div class="card">
    <h2>Smooth area</h2>
    <h3>Daily active users, y axis not forced to zero</h3>
    ${exampleSmoothLineChart()}

  </div>
  <div class="card">
    <h2>Step with points</h2>
    <h3>a only</h3>
    ${exampleStepsLineChart()}

  </div>
  <div class="card">
    <h2>Numeric x axis</h2>
    <h3>Retention by weeks since signup</h3>
    ${exampleNumericAxisXLineChart()}

  </div>
  <div class="card">
    <h2>Custom colors</h2>
    <h3>Thicker lines, no grid</h3>
    ${exampleCustomColorLineChart()}

  </div>
</div>

## Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column on the y axis. Throws an error listing available columns if not found |
| `x` | `"x"` | Name of the horizontal column. Dates and date strings get a UTC time axis, numbers a linear axis. Throws the same error if not found |
| `series` | `null` | Name of the dimension column, one line per distinct value. Omit for a single line |
| `curve` | `"linear"` | `"linear"`, `"monotone"`, `"natural"`, or `"step"` |
| `area` | `false` | Fill under each line |
| `zero` | `true` | Start the y axis at 0 (or at the lowest value if there are negatives). Set `false` to fit the data range |
| `domain` | `null` | `[min, max]` for the y axis. Overrides `zero` and skips nice'ing |
| `legend` | `"top"` | `"top"`, `"end"` (name and last value at the line ends), or `null`. Only applies with `series` |
| `colors` | 5 built-in | Series colors (or line color without `series`), repeats if there are more series |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `axisLabel` | `""` | Title for the y axis |
| `strokeWidth` | `2` | Line width in px |
| `areaOpacity` | `0.15` | Area fill opacity |
| `showPoints` | `false` | Draw a dot at every data point |
| `pointRadius` | `3` | Dot radius in px |
| `showGrid` | `true` | Horizontal gridlines |
| `gridOpacity` | `0.1` | Gridline opacity |
| `valueFormat` | `d3.format(",")` | Number format for y ticks, end labels, and tooltips |
| `xFormat` | `null` | Format for x ticks and the tooltip header. `null` uses the scale's default for ticks and `%b %-d, %Y` for dates. For years, pass `d3.format("d")` |
| `width` | `900` | Chart width in px (scales to container) |
| `height` | `420` | Chart height in px |
| `margin` | `{top: 44, right: 24, bottom: 32, left: 56}` | Partial override, e.g. `{right: 140}`. `top` is 28 without a top legend, and `right` is 110 with `legend: "end"` |
| `animate` | `true` | Reveal the lines left to right on load |
| `duration` | `900` | Reveal duration in ms |