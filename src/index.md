---
toc: false
---

# Viz Kit

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.

```sh
npm install github:bradfordjohnson/viz-kit
```

```js
import { pages } from "./pages.js";
import * as charts from "./charts.js";

display(html`<div class="grid grid-cols-3" style="grid-auto-rows: auto;">
  ${pages.map(({ name, path, example }) => html`
    <div class="card">
      <h2><a href=${path}>${name}</a></h2>
      ${charts[example]()}
    </div>
  `)}
</div>`);
```