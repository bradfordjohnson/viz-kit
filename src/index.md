---
toc: false
---

# Viz Kit

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.

```js
import {exampleBarChart, exampleVerticalFunnelChart, exampleVerticalRaincloudChart, exampleLineChart, exampleTreemapChart, exampleScatterChart, exampleHeatmapChart} from "./charts.js";
```

<div class="grid grid-cols-2">
  <div class="card">
    <h2><a href="/raincloud">Raincloud</a></h2>
      ${exampleVerticalRaincloudChart()}
  
  </div>
  <div class="card">
    <h2><a href="/funnel">Funnel</a></h2>
      ${exampleVerticalFunnelChart()}
  
  </div>
  <div class="card">
    <h2><a href="/bar">Bar</a></h2>
    ${exampleBarChart()}
  
  </div>
  <div class="card">
    <h2><a href="/line">Line</a></h2>
    ${exampleLineChart()}
  
  </div>
  <div class="card">
    <h2><a href="/treemap">Treemap</a></h2>
    ${exampleTreemapChart()}
  
  </div>
  <div class="card">
    <h2><a href="/scatter">Scatter</a></h2>
    ${exampleScatterChart()}
  
  </div>
  <div class="card">
    <h2><a href="/heatmap">Heatmap</a></h2>
    ${exampleHeatmapChart()}
  
  </div>
</div>