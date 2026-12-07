```js
import {
  mrrBridge,
  profitBridge,
  cashFlow,
  exampleWaterfallChart,
  exampleHorizontalWaterfallChart,
  exampleCashFlowWaterfallChart
} from "../charts.js";
import {waterfallChart} from "../components/waterfall.js";
```

# Waterfall

A D3 waterfall chart that breaks a change into its parts. Each step floats from the running total, so you can see what moved a number and by how much. Use it for revenue bridges (new, expansion, contraction, churn), profit walks from revenue to net income, variance breakdowns, and cash flow.

```js
waterfallChart([...mrrBridge], { category: "step", value: "change", total: "start", endLabel: "Ending MRR" })
```

## Usage

Pass an array of objects with one row per step, in order. `category` names the label column and `value` (required) names the metric. Every step is a change that moves the running total up or down, and increases, decreases, and totals get their own colors.

Three options handle the totals:

- **`total`** names a column that marks total rows. A total row draws a bar from zero. With a value, it resets the running total to that value, which is how you set the starting level. With no value, it shows the running total so far, which makes it a subtotal.
- **`endLabel`** appends a final total bar showing the running total, so you don't have to compute the ending value yourself.
- Rows that aren't marked as totals and have no numeric value are skipped.

```js run=false
import {waterfallChart} from "viz-kit";
```

```js run=false
waterfallChart(profitBridge, {
  category: "item",
  value: "amount",
  total: "subtotal",
  endLabel: "Net income",
  valueLabel: "$K",
  orient: "horizontal"
})
```

The flag column must appear on the first row of your data, because the chart reads the column names from it. Values like `true`, `"true"`, `"yes"`, and `1` all count as marked.

## Examples

<div class="grid grid-cols-2" style="grid-auto-rows: auto;">
  <div class="card">
    <h2>Revenue bridge</h2>
    <h3>Starting MRR to ending MRR</h3>
    ${exampleWaterfallChart()}
    
  </div>
  <div class="card">
    <h2>Profit walk</h2>
    <h3>Horizontal, with a gross profit subtotal</h3>
    ${exampleHorizontalWaterfallChart()}

  </div>
  <div class="card">
    <h2>Cash flow</h2>
    <h3>Crosses zero, custom colors</h3>
    ${exampleCashFlowWaterfallChart()}

  </div>
</div>

## Reading the chart

- **Colors:** blue for totals, green for increases, red for decreases. The legend shows only the kinds that appear.
- **Connectors:** a dashed line links the end of each bar to the start of the next, at the running total.
- **Labels:** changes show a sign (`+18`, `−4.2`) and totals don't. Each label sits beyond the end of its bar, in the direction the bar points.
- **Tooltip:** for a step it shows the change, the total after it, and the change as a percent of the total before it. For a total it shows the level.
- **Crossing zero:** a zero line replaces the category axis baseline, and bars run from the running total before to the running total after.
- **Zooming in:** `domain: [100, 140]` zooms the value axis to show small changes on a large base. Bars are clipped at the axis edge, so total bars start at the edge instead of zero. That is a common bridge convention, but use it with care.

## Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column: the change for a step, or the level for a total row. Throws an error listing available columns if not found |
| `category` | `"category"` | Name of the column that labels each step. Throws the same error if not found |
| `total` | `null` | Name of a column that marks total rows. A total with a value resets the running total to it. One with no value shows the running total (a subtotal) |
| `endLabel` | `null` | Appends a final total bar with this label, showing the running total |
| `orient` | `"vertical"` | `"vertical"` or `"horizontal"` |
| `colors` | `["#4e79a7", "#59a14f", "#e15759"]` | Colors for `[total, increase, decrease]` |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `axisLabel` | `""` | Title for the value axis |
| `domain` | `null` | `[min, max]` for the value axis. Bars are clipped to it. Defaults to the data extent, with room below for labels that point down |
| `padding` | `0.3` | Space between bars, as a fraction of the band |
| `radius` | `3` | Bar corner radius |
| `showConnectors` | `true` | Dashed lines between bars |
| `showValues` | `true` | Value label at the end of each bar |
| `showLegend` | `true` | Total, Increase, and Decrease legend |
| `showGrid` | `true` | Gridlines on the value axis |
| `gridOpacity` | `0.1` | Gridline opacity |
| `valueFormat` | `d3.format(",")` | Number format for totals and the axis |
| `deltaFormat` | `d3.format("+,")` | Number format for changes, with an explicit sign |
| `pctFormat` | `d3.format("+.1%")` | Format for the change relative to the running total, in tooltips |
| `width` | `900` | Chart width in px (scales to container) |
| `height` | `420` | Chart height in px |
| `margin` | vertical: `{top: 44, right: 16, bottom: 36, left: 56}`<br>horizontal: `{top: 36, right: 48, bottom: 44, left: 120}` | Partial override, e.g. `{left: 200}`. `top` shrinks to 28 (vertical) or 16 (horizontal) without a legend |
| `animate` | `true` | Grow the bars from their starting levels, left to right, on load |
| `duration` | `700` | Bar animation duration in ms |