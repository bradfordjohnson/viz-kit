---
toc: false
---

# Viz Kit

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.

```js
import {exampleBarChart, exampleVerticalFunnelChart, exampleVerticalRaincloudChart, exampleLineChart, exampleTreemapChart, exampleScatterChart, exampleHeatmapChart, exampleSankeyChart, exampleWaterfallChart} from "./charts.js";
```

<div class="grid grid-cols-3" style="grid-auto-rows: auto;">
  <div class="card">
    <h2><a href="/charts/raincloud">Raincloud</a></h2>
      ${exampleVerticalRaincloudChart()}
  
  </div>

  <div class="card">
    <h2><a href="/charts/funnel">Funnel</a></h2>
      ${exampleVerticalFunnelChart()}
  
  </div>

  <div class="card">
    <h2><a href="/charts/bar">Bar</a></h2>
    ${exampleBarChart()}
  
  </div>

  <div class="card">
    <h2><a href="/charts/line">Line</a></h2>
    ${exampleLineChart()}
  
  </div>

  <div class="card">
    <h2><a href="/charts/treemap">Treemap</a></h2>
    ${exampleTreemapChart()}
  
  </div>

  <div class="card">
    <h2><a href="/charts/scatter">Scatter</a></h2>
    ${exampleScatterChart()}
  
  </div>

  <div class="card">
    <h2><a href="/charts/heatmap">Heatmap</a></h2>
    ${exampleHeatmapChart()}
  
  </div>

  <div class="card">
    <h2><a href="/charts/sankey">Sankey</a></h2>
    ${exampleSankeyChart()}
  
  </div>

  <div class="card">
    <h2><a href="/charts/waterfall">Waterfall</a></h2>
    ${exampleWaterfallChart()}
  
  </div>
</div>