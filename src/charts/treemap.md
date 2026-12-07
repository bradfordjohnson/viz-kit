```js
import {
  exampleTreemapChart,
  exampleGroupedTreemapChart,
  exampleNestedTreemapChart,
  exampleStyledTreemapChart
} from "../charts.js";
```

# Treemap

A D3 treemap that sizes tiles by a metric, with optional nesting into labeled groups. Use it for part-to-whole views with many categories, such as storage by file type, cloud spend by team and service, or population by continent and country.

```js
exampleTreemapChart()
```

## Usage

Pass a flat array of objects with one row per tile. `name` names the label column, `value` (required) names the metric that sizes each tile, and `group` optionally nests tiles into labeled groups. `group` also accepts an array, outermost first, for deeper hierarchies. Group totals, shares, and the layout are derived for you.

```js run=false
import {treemapChart} from "viz-kit";
```

## Examples

<div class="grid grid-cols-2" style="grid-auto-rows: auto;">
  <div class="card">
    <h2>Grouped</h2>
    <h3>Cloud spend by team and service</h3>
    ${exampleGroupedTreemapChart()}

  </div>
  <div class="card">
    <h2>Nested</h2>
    <h3>Population by continent and country</h3>
    ${exampleNestedTreemapChart()}

  </div>
  <div class="card">
    <h2>Colored by service</h2>
    <h3>Same service, same color across teams</h3>
    ${exampleStyledTreemapChart()}
    
  </div>
</div>

### Reading the chart

- **Tile size:** area is proportional to the metric.
- **Group header:** the group name, then its total in a dimmer weight.
- **Color:** with groups, each group gets its own color. Without groups, tiles are shaded from light to dark by size. `colorBy: "name"` gives the same name the same color across groups.
- **Labels:** names and values are hidden on tiles too small to fit them. Tooltips always show the share of total and the share of the group.

### Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column that sizes the tiles (non-negative). Throws an error listing available columns if not found |
| `name` | `"name"` | Name of the column that labels each tile. Throws the same error if not found |
| `group` | `null` | Column name, or an array of names (outermost first), that nests tiles into labeled groups. For example, `["team", "service"]` |
| `colorBy` | `null` | `"group"`, `"name"`, or `"value"`. `null` picks `"group"` when grouped and `"value"` otherwise |
| `tile` | `"squarify"` | Layout: `"squarify"`, `"binary"`, `"slice"`, `"dice"`, or `"sliceDice"` |
| `sort` | `"desc"` | `"desc"`, `"asc"`, or `null` for data order, applied within each group |
| `colors` | 5 built-in | Group (or tile name) colors, repeats if there are more. With `colorBy: "value"`, the first color is the dark end of the shading |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `gap` | `2` | Space between tiles in px |
| `radius` | `4` | Tile corner radius |
| `headerHeight` | `24` | Height of the label strip above each group |
| `showGroupLabels` | `true` | Group name and total above each group |
| `showLabels` | `true` | Tile names, hidden on tiles too small to fit them |
| `showValues` | `true` | Value under each tile name, hidden if it doesn't fit |
| `valueFormat` | `d3.format(",")` | Number format for labels and tooltips |
| `pctFormat` | `d3.format(".1%")` | Format for the shares in the tooltip |
| `width` | `900` | Chart width in px (scales to container) |
| `height` | `520` | Chart height in px |
| `margin` | `{top: 8, right: 8, bottom: 8, left: 8}` | Partial override, e.g. `{left: 16}` |
| `animate` | `true` | Grow tiles from their centers on load |
| `duration` | `700` | Tile animation duration in ms |