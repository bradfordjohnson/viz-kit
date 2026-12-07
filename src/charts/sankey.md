```js
import {
  signupFlow,
  journeys,
  exampleSankeyChart,
  exampleJourneySankeyChart,
  exampleLayerSankeyChart
} from "../charts.js";
import {sankeyChart} from "../components/sankey.js";
```

# Sankey

A D3 Sankey diagram that shows how a quantity flows between stages. Node height is the total flow through a node, and link width is the size of each flow. Use it for user journeys, traffic sources to outcomes, and budget or funnel breakdowns where you want to see where things go, not only how many drop off.

```js
sankeyChart([...signupFlow], { value: "users" })
```

## Usage

The chart takes the same rows two ways, depending on how your data is shaped.

**Links:** one row per link. `source` and `target` name the columns holding each flow's origin and destination, and `value` (required) names the metric that sizes it. Rows with the same pair are summed.

**Steps:** one row per path. `steps` lists the columns left to right, and each row adds its value to every hop along them. A missing value ends the path there, so a visitor who bounced simply stops at that column. The same name in two columns becomes two separate nodes.

```js run=false
import {sankeyChart} from "viz-kit";
```

```js run=false
sankeyChart(signupFlow, {
  source: "source",
  target: "target",
  value: "users",
  valueLabel: "users"
})
```

```js run=false
sankeyChart(journeys, {
  value: "users",
  steps: ["channel", "landing", "outcome", "plan"],
  stepLabels: ["Channel", "Landing page", "Outcome", "Plan"]
})
```

## Examples

<div class="grid grid-cols-2" style="grid-auto-rows: auto;">
  <div class="card">
    <h2>Links</h2>
    <h3>Channel to plan to outcome, gradient flows</h3>
    ${exampleSankeyChart()}

  </div>
  <div class="card">
    <h2>Steps</h2>
    <h3>Visitor paths with column headers</h3>
    ${exampleJourneySankeyChart()}

  </div>
  <div class="card">
    <h2>Colored by column</h2>
    <h3>Left-aligned, neutral flows</h3>
    ${exampleLayerSankeyChart()}
    
  </div>
</div>

## Reading the chart

- **Hover:** a node highlights the flows into and out of it, and a link highlights itself. The tooltip shows the value, the share of the total flow, and for a link the share of its source. For nodes where less flows out than in, it also shows the percent that continue.
- **Labels:** the first column's labels sit outside on the left and the rest to the right of each node. Names are hidden on nodes too short to fit them, and values on nodes too short for a second line. Tooltips always have the details.
- **Layout:** the left and right margins are sized to the outer labels. Pass `margin` to override.
- **Cycles:** flows must move in one direction. A link from a node to itself, or a loop such as A to B to A, throws an error instead of drawing something misleading.
- **Dependency:** this chart uses `d3-sankey`. Observable Framework resolves `npm:d3-sankey` automatically. In another project, run `npm install d3-sankey`.

## Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column that sizes the flows. Rows that aren't positive are skipped. Throws an error listing available columns if not found |
| `source` | `"source"` | Links mode: name of the column holding each flow's origin. Throws the same error if not found |
| `target` | `"target"` | Links mode: name of the column holding each flow's destination |
| `steps` | `null` | Steps mode: array of at least two column names, left to right. Overrides `source` and `target` |
| `stepLabels` | `null` | Steps mode: header text for each column. Defaults to the column names |
| `align` | `"justify"` | Links mode: `"justify"`, `"left"`, `"right"`, or `"center"`. Steps mode always uses strict columns |
| `colorBy` | `"node"` | `"node"` gives each name its own color; `"layer"` colors each column |
| `linkColor` | `"gradient"` | `"gradient"` (source color to target color), `"source"`, `"target"`, or `"neutral"` |
| `linkOpacity` | `0.4` | Flow opacity at rest |
| `colors` | 5 built-in | Node (or column) colors, repeats if there are more |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `nodeWidth` | `14` | Node width in px |
| `nodePadding` | `14` | Vertical space between nodes in a column, in px |
| `iterations` | `6` | Layout relaxation passes. More passes reduce crossings slightly on dense graphs |
| `radius` | `3` | Node corner radius |
| `showLabels` | `true` | Node names, hidden on nodes too short to fit them |
| `showValues` | `true` | Node totals under the names, hidden on short nodes |
| `showStepLabels` | `true` | Column headers above the chart (steps mode) |
| `valueFormat` | `d3.format(",")` | Number format for labels and tooltips |
| `pctFormat` | `d3.format(".1%")` | Format for the shares in the tooltip |
| `width` | `900` | Chart width in px (scales to container) |
| `height` | `480` | Chart height in px |
| `margin` | `{top: 8, right: auto, bottom: 8, left: auto}` | Partial override, e.g. `{left: 160}`. `top` is 28 when column headers show, and `left` and `right` are sized to the outer labels |
| `animate` | `true` | Reveal the flows left to right and fade in the nodes and labels on load |
| `duration` | `900` | Reveal duration in ms |