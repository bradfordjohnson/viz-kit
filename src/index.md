# Viz Kit

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.

```js
import {exampleBarChart} from "./bar.js";
import {exampleVerticalFunnelChart} from "./funnel.js";
import {exampleVerticalRaincloudChart} from "./raincloud.js";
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
</div>