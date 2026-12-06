# Bar

A D3 bar chart with simple, stacked, grouped, and 100% stacked variations in either orientation. Use it for category comparisons, composition over time, or share of total, such as support tickets by status for each day of the week.

```js
exampleBarChart()
```

## Usage

Pass an array of objects with one row per category (or per category and series). `category` names the label column, `value` (required) names the metric, and `series` optionally splits each bar. `mode` picks the variation: `"stacked"` (default), `"grouped"`, or `"percent"`. Without `series`, rows sharing a category are summed into one bar.

```js run=false
import {barChart} from "../components/bar.js";
```

```js
import {exampleBarChart, exampleGroupedBarChart, exampleStackedBarChart} from "../charts.js";
```

## Examples

```js
const size = {width: 460, height: 320};
```

<div class="grid grid-cols-2">
  <div class="card">
    <h2>Grouped</h2>
    <h3>Free vs Pro users by region</h3>
    ${exampleGroupedBarChart()}

  </div>

  <div class="card">
    <h2>100% stacked, horizontal</h2>
    <h3>Survey sentiment by product area</h3>
    ${exampleStackedBarChart()}

  </div>
</div>

## Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column that sizes the bars. Throws an error listing available columns if not found |
| `category` | `"category"` | Name of the dimension column that labels each bar. Throws the same error if not found |
| `series` | `null` | Name of a second dimension column that splits each bar into segments or side-by-side bars. Omit for simple bars |
| `mode` | `"stacked"` | `"stacked"`, `"grouped"`, or `"percent"` (100% stacked). Ignored without `series` |
| `orient` | `"vertical"` | `"vertical"` or `"horizontal"` |
| `sort` | `null` | `null` keeps data order; `"asc"` or `"desc"` sorts by each bar's total |
| `colors` | 5 built-in | Series colors (or bar color without `series`), repeats if there are more series |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `axisLabel` | `""` | Title for the value axis |
| `max` | `null` | Fixed top of the value axis; `null` derives a nice'd max from the data |
| `padding` | `0.25` | Space between bars, as a fraction of each band |
| `radius` | `4` | Corner radius on the outer end of each bar |
| `showGrid` | `true` | Gridlines behind the bars |
| `gridOpacity` | `0.1` | Gridline opacity |
| `showValues` | `true` | Value labels on the bars: inside segments when stacked (hidden if they don't fit), at the bar end otherwise |
| `showTotals` | `true` | Total above each stack, in `"stacked"` mode only |
| `showLegend` | `true` | Series legend, shown only when `series` is set |
| `valueFormat` | `d3.format(",")` | Number format for ticks, labels, and tooltips |
| `pctFormat` | `d3.format(".0%")` | Percent format for `"percent"` mode and tooltip shares |
| `width` | `900` | Chart width in px (scales to container) |
| `height` | `420` | Chart height in px |
| `margin` | vertical: `{top: 44, right: 16, bottom: 36, left: 56}`<br>horizontal: `{top: 36, right: 48, bottom: 44, left: 120}` | Partial override, e.g. `{left: 200}`. `top` shrinks to 28 or 16 when there is no `series`. Horizontal `left` leaves room for category labels |
| `animate` | `true` | Animate on load |
| `duration` | `700` | Bar animation duration in ms |