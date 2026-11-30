# Viz Kit

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.


## Raincloud

A D3 raincloud plot that shows a distribution three ways at once: a smoothed density cloud, a box plot with whiskers, and the raw observations as jittered "rain". It is useful for comparing distributions across groups, such as session length by device, latency by region, or scores by cohort, without hiding the shape or the sample size behind a single summary statistic.

```js
raincloudChart([...sessions], { group: "device", value: "minutes" })
```

### Usage

Pass an array of objects with one row per observation. `value` (required) names the metric column, and `group` names the dimension column that gets one cloud per distinct value. Omit `group` to draw a single cloud. The density, quartiles, whiskers, mean and `n` are all derived for you.

```js echo
import {raincloudChart} from "./components/raincloud.js";
```

```js
const rand = d3.randomNormal.source(d3.randomLcg(7));

const spec = [
  {device: "Desktop", n: 120, mu: 8.5, sd: 3.2},
  {device: "Mobile",  n: 160, mu: 4.2, sd: 2.1},
  {device: "Tablet",  n:  70, mu: 6.0, sd: 2.6}
];

const sessions = spec.flatMap(({device, n, mu, sd}) => {
  const draw = rand(mu, sd);
  return d3.range(n).map(() => ({
    device,
    minutes: Math.max(0.2, draw())   // no negative session lengths
  }));
});
```

### Examples

<div class="grid grid-cols-2">
  <div class="card">
    <h2>Horizontal</h2>
    <h3>Default orientation</h3>
    ${raincloudChart(sessions, {
      group: "device",
      value: "minutes",
      valueLabel: "min",
      axisLabel: "Session length (minutes) →",
      width: 460,
      cloudHeight: 60,
      rainHeight: 30,
      gap: 20,
      margin: {left: 90}
    })}
  </div>
  <div class="card">
    <h2>Vertical</h2>
    <h3>Columns instead of rows</h3>
    ${raincloudChart(sessions, {
      group: "device",
      value: "minutes",
      valueLabel: "min",
      axisLabel: "Session length (minutes) ↑",
      orient: "vertical",
      height: 360,
      cloudHeight: 60,
      rainHeight: 30,
      gap: 20
    })}
  </div>
  <div class="card">
    <h2>Single cloud</h2>
    <h3>No group</h3>
    ${raincloudChart(sessions, {
      value: "minutes",
      valueLabel: "min",
      axisLabel: "Session length (minutes) →",
      width: 460,
      cloudHeight: 60,
      rainHeight: 30,
      margin: {left: 24}
    })}
  </div>
  <div class="card">
    <h2>Group-scaled, no rain</h2>
    <h3>Fixed bandwidth</h3>
    ${raincloudChart(sessions, {
      group: "device",
      value: "minutes",
      densityScale: "group",
      bandwidth: 0.6,
      showRain: false,
      colors: ["#6366f1", "#8b5cf6", "#ec4899"],
      width: 460,
      cloudHeight: 60,
      gap: 20,
      margin: {left: 90}
    })}
  </div>
</div>

### Reading the chart

- **Cloud:** a kernel density estimate of the values. Taller means more observations near that value.
- **Box:** the shaded bar spans the interquartile range (Q1 to Q3), the light line inside it marks the median, and the whiskers reach the furthest points within 1.5 × IQR.
- **Rain:** one dot per observation, jittered across its strip so overlapping values stay visible.
- **Tooltips:** hover a cloud or box for `n`, median, mean and IQR, or a dot for its exact value.

### Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column plotted on the value axis. Throws an error listing available columns if not found |
| `group` | `null` | Name of the dimension column, one cloud per distinct value. Omit for a single cloud. Throws the same error if not found |
| `orient` | `"horizontal"` | `"horizontal"` or `"vertical"`. Throws an error for any other value |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `axisLabel` | `""` | Title for the value axis |
| `domain` | `null` | `[min, max]` for the value axis; defaults to the nice'd data extent |
| `bandwidth` | `null` | KDE bandwidth; `null` uses Silverman's rule per group |
| `densityScale` | `"shared"` | `"shared"` keeps cloud areas comparable across groups; `"group"` fills each cloud's full thickness |
| `colors` | 5 built-in | Group colors, repeats if there are more groups |
| `cloudOpacity` | `0.55` | Cloud fill opacity |
| `pointRadius` | `3` | Rain point radius in px |
| `pointOpacity` | `0.6` | Rain point opacity |
| `seed` | `42` | Seed for the jitter, so the rain is identical on every render |
| `showCloud` | `true` | Toggle the density cloud |
| `showBox` | `true` | Toggle the box plot |
| `showRain` | `true` | Toggle the jittered points |
| `valueFormat` | `d3.format(",.1~f")` | Number format for ticks and tooltips |
| `width` | `900` | Chart width in px, horizontal mode (scales to container) |
| `height` | `480` | Chart height in px, vertical mode. In vertical mode the width comes from the number of groups |
| `cloudHeight` | `90` | Max thickness of each cloud, perpendicular to the value axis |
| `boxHeight` | `14` | Thickness of each box |
| `rainHeight` | `44` | Thickness of the point strip |
| `sectionGap` | `8` | Space between cloud, box and rain |
| `gap` | `36` | Space between groups |
| `margin` | horizontal: `{top: 16, right: 24, bottom: 44, left: 140}`<br>vertical: `{top: 28, right: 24, bottom: 56, left: 56}` | Partial override, e.g. `{left: 200}` keeps the other sides at their defaults. Horizontal `left` leaves room for group labels; vertical `bottom` does |
| `animate` | `true` | Animate on load |
| `duration` | `700` | Cloud animation duration in ms |

## Funnel

A D3 funnel chart that visualizes sequential drop-off across ordered stages-commonly used for product onboarding, checkout flows, and marketing or sales pipelines.

```js
funnelChart([...funnel], { value: "users", align: "center" })
```

### Usage

Pass an array of objects ordered top to bottom, with one row per stage. `stage` sets the metric label, and `value` (required) specifies the metric that sizes each bar.

```js echo
import {funnelChart} from "./components/funnel.js";
```

```js
const funnel = [
  {stage: "Visits", users: 10000},
  {stage: "Signups", users: 3400},
  {stage: "Activations", users: 1450},
  {stage: "Purchases", users: 520}
];
```

### Examples

<div class="grid grid-cols-2">
  <div class="card">
    <h2>Left-aligned</h2>
    <h3>Percentages line up in one column</h3>
    ${funnelChart([...funnel], {
      value: "users",
      align: "left",
      width: 460,
      barHeight: 40,
      gap: 36,
      margin: {top: 16, right: 110, bottom: 16, left: 16}
    })}
  </div>
  <div class="card">
    <h2>Custom colors</h2>
    <h3>With a tooltip unit</h3>
    ${funnelChart([...funnel], {
      value: "users",
      valueLabel: "users",
      colors: ["#6366f1", "#8b5cf6", "#ec4899"],
      width: 460,
      barHeight: 40,
      gap: 36,
      margin: {top: 16, right: 110, bottom: 16, left: 16}
    })}
  </div>
</div>

### Options

| Option | Default | Description |
|---|---|---|
| `value` | required | Name of the metric column that sizes the bars |
| `stage` | `"stage"` | Name of the dimension column that labels each step. Throws an error listing available columns if not found |
| `align` | `"center"` | `"center"` or `"left"`. When `"left"`, step-to-step percentages line up in a single column |
| `colors` | 5 built-in | Bar colors, repeats if there are more stages |
| `valueLabel` | `""` | Text after the number in the tooltip |
| `bandColor` | `"#eeeeee"` | Connector fill |
| `bandOpacity` | `1` | Connector opacity |
| `pctFormat` | `d3.format(".0%")` | Step-to-step % format |
| `valueFormat` | `d3.format(",")` | Volume format |
| `width` | `900` | Chart width in px (scales to container) |
| `barHeight` | `56` | Height of each bar in px |
| `gap` | `44` | Vertical space between bars, holds the connector and % label |
| `margin` | `{top: 16, right: 200, bottom: 16, left: 16}` | Chart margins; `right` leaves room for the labels |
| `animate` | `true` | Animate on load |
| `duration` | `700` | Bar animation duration in ms |


## Bar

A D3 bar chart with simple, stacked, grouped, and 100% stacked variations in either orientation. Use it for category comparisons, composition over time, or share of total, such as support tickets by status for each day of the week.

```js
barChart([...tickets], { category: "day", value: "tickets", series: "status" })
```

### Usage

Pass an array of objects with one row per category (or per category and series). `category` names the label column, `value` (required) names the metric, and `series` optionally splits each bar. `mode` picks the variation: `"stacked"` (default), `"grouped"`, or `"percent"`. Without `series`, rows sharing a category are summed into one bar.

```js echo
import {barChart} from "./components/bar.js";
```

```js
const tickets = [
  {day: "Mon", status: "Resolved",  tickets: 142},
  {day: "Mon", status: "Pending",   tickets: 38},
  {day: "Mon", status: "Escalated", tickets: 12},
  {day: "Tue", status: "Resolved",  tickets: 168},
  {day: "Tue", status: "Pending",   tickets: 45},
  {day: "Tue", status: "Escalated", tickets: 15},
  {day: "Wed", status: "Resolved",  tickets: 155},
  {day: "Wed", status: "Pending",   tickets: 41},
  {day: "Wed", status: "Escalated", tickets: 18},
  {day: "Thu", status: "Resolved",  tickets: 131},
  {day: "Thu", status: "Pending",   tickets: 52},
  {day: "Thu", status: "Escalated", tickets: 22},
  {day: "Fri", status: "Resolved",  tickets: 97},
  {day: "Fri", status: "Pending",   tickets: 60},
  {day: "Fri", status: "Escalated", tickets: 9}
];
```

```js
const signups = [
  {channel: "Organic",  signups: 4200},
  {channel: "Direct",   signups: 2300},
  {channel: "Paid",     signups: 3100},
  {channel: "Referral", signups: 1800},
  {channel: "Email",    signups: 1250},
  {channel: "Partners", signups: 640}
];
```

```js
const satisfaction = [
  {area: "Onboarding", rating: "Positive", responses: 210},
  {area: "Onboarding", rating: "Neutral",  responses: 90},
  {area: "Onboarding", rating: "Negative", responses: 40},
  {area: "Dashboard",  rating: "Positive", responses: 320},
  {area: "Dashboard",  rating: "Neutral",  responses: 110},
  {area: "Dashboard",  rating: "Negative", responses: 35},
  {area: "Mobile app", rating: "Positive", responses: 180},
  {area: "Mobile app", rating: "Neutral",  responses: 95},
  {area: "Mobile app", rating: "Negative", responses: 85},
  {area: "API",        rating: "Positive", responses: 140},
  {area: "API",        rating: "Neutral",  responses: 40},
  {area: "API",        rating: "Negative", responses: 20},
  {area: "Billing",    rating: "Positive", responses: 90},
  {area: "Billing",    rating: "Neutral",  responses: 70},
  {area: "Billing",    rating: "Negative", responses: 75},
  {area: "Support",    rating: "Positive", responses: 260},
  {area: "Support",    rating: "Neutral",  responses: 80},
  {area: "Support",    rating: "Negative", responses: 60}
];
```

```js
const plans = [
  {region: "Americas", plan: "Free", users: 5200},
  {region: "Americas", plan: "Pro",  users: 1400},
  {region: "Europe",   plan: "Free", users: 3900},
  {region: "Europe",   plan: "Pro",  users: 1250},
  {region: "APAC",     plan: "Free", users: 4600},
  {region: "APAC",     plan: "Pro",  users: 820},
  {region: "Africa",   plan: "Free", users: 1500},
  {region: "Africa",   plan: "Pro",  users: 210}
];
```

```js
const timeUse = [
  {role: "Engineers", activity: "Focus work", hours: 20},
  {role: "Engineers", activity: "Meetings",   hours: 6},
  {role: "Engineers", activity: "Reviews",    hours: 6},
  {role: "Engineers", activity: "Planning",   hours: 4},
  {role: "Engineers", activity: "Admin",      hours: 4},
  {role: "Designers", activity: "Focus work", hours: 17},
  {role: "Designers", activity: "Meetings",   hours: 9},
  {role: "Designers", activity: "Reviews",    hours: 6},
  {role: "Designers", activity: "Planning",   hours: 5},
  {role: "Designers", activity: "Admin",      hours: 3},
  {role: "PMs",       activity: "Focus work", hours: 8},
  {role: "PMs",       activity: "Meetings",   hours: 16},
  {role: "PMs",       activity: "Reviews",    hours: 4},
  {role: "PMs",       activity: "Planning",   hours: 10},
  {role: "PMs",       activity: "Admin",      hours: 4},
  {role: "Analysts",  activity: "Focus work", hours: 16},
  {role: "Analysts",  activity: "Meetings",   hours: 8},
  {role: "Analysts",  activity: "Reviews",    hours: 5},
  {role: "Analysts",  activity: "Planning",   hours: 4},
  {role: "Analysts",  activity: "Admin",      hours: 5}
];
```

### Examples

```js
const size = {width: 460, height: 320};
```

<div class="grid grid-cols-2">
  <div class="card">
    <h2>Simple, sorted</h2>
    <h3>Signups by channel, largest first</h3>
    ${barChart(signups, {...size, category: "channel", value: "signups", valueLabel: "signups",
      orient: "horizontal", sort: "desc", margin: {left: 70}})}
  </div>
  <div class="card">
    <h2>Stacked</h2>
    <h3>Tickets by status, with totals</h3>
    ${barChart(tickets, {...size, category: "day", value: "tickets", series: "status", valueLabel: "tickets"})}
  </div>
  <div class="card">
    <h2>100% stacked, horizontal</h2>
    <h3>Survey sentiment by product area</h3>
    ${barChart(satisfaction, {...size, category: "area", value: "responses", series: "rating",
      mode: "percent", orient: "horizontal", margin: {left: 90},
      colors: ["#59a14f", "#bab0ab", "#e15759"]})}
  </div>
  <div class="card">
    <h2>Grouped</h2>
    <h3>Free vs Pro users by region</h3>
    ${barChart(plans, {...size, category: "region", value: "users", series: "plan",
      mode: "grouped", valueLabel: "users"})}
  </div>
  <div class="card">
    <h2>Five series, horizontal</h2>
    <h3>Weekly hours by role</h3>
    ${barChart(timeUse, {...size, category: "role", value: "hours", series: "activity",
      orient: "horizontal", margin: {left: 80}, valueLabel: "hrs"})}
  </div>
  <div class="card">
    <h2>Single color, no grid</h2>
    <h3>Rounder corners</h3>
    ${barChart(signups, {...size, category: "channel", value: "signups", sort: "desc",
      radius: 8, showGrid: false, colors: ["#6366f1"]})}
  </div>
</div>

### Options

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