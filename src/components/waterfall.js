import * as d3 from "npm:d3";
import {
  PALETTE, columnsOf, requireColumn, requireOneOf, requireValue,
  createChart, unitOf, styleGridAxis, styleCategoryAxis, axisTitle, drawLegend, fadeIn
} from "./shared.js";

const KIND = {total: "Total", up: "Increase", down: "Decrease"};

/**
 * Data contract: array of objects, one row per step, in order.
 *   { [category]: string, [value]: number, [total]?: boolean }
 *   category = name of the column that labels each step
 *   value    = name of the metric column: the change for a step, or the level for a total row
 *   total    = optional name of a column marking total rows. A total row draws a bar from zero:
 *              with a value it resets the running total to that value (e.g. the starting level);
 *              with no value it shows the running total so far (a subtotal)
 * Everything else (running totals, connectors, direction colors) is derived here.
 */
export function waterfallChart(data, {
  category = "category",       // name of the column that labels each step
  value,                       // required: name of the metric column
  total = null,                // optional: name of a column marking total rows (true / "true" / "yes" / 1)
  endLabel = null,             // optional: appends a final total bar with this label, showing the running total
  orient = "vertical",         // "vertical" | "horizontal"
  valueLabel = "",             // optional text after the number in the tooltip
  axisLabel = "",              // optional title for the value axis
  width = 900,
  height = 420,
  margin = null,               // partial override, e.g. {left: 200}; defaults depend on orient
  padding = 0.3,               // space between bars, as a fraction of the band
  radius = 3,                  // bar corner radius
  domain = null,               // [min, max] for the value axis; bars are clipped to it. Defaults to the data extent
  colors = [PALETTE[0], PALETTE[2], PALETTE[3]],   // [total, increase, decrease]
  showConnectors = true,       // dashed lines linking each bar's end to the next bar
  showValues = true,           // value label at the end of each bar
  showLegend = true,           // Increase / Decrease / Total legend
  showGrid = true,
  gridOpacity = 0.1,
  valueFormat = d3.format(","),     // totals and the axis
  deltaFormat = d3.format("+,"),    // changes, with an explicit sign
  pctFormat = d3.format("+.1%"),    // change relative to the running total, in tooltips
  animate = true,
  duration = 700
} = {}) {
  const columns = columnsOf(data);
  requireColumn("waterfallChart", columns, "category", category);
  requireValue("waterfallChart", columns, value);
  if (total) requireColumn("waterfallChart", columns, "total", total);
  requireOneOf("waterfallChart", "orient", orient, ["vertical", "horizontal"]);

  const vertical = orient === "vertical";
  const m = {
    ...(vertical
      ? {top: showLegend ? 44 : 28, right: 16, bottom: 36, left: 56}
      : {top: showLegend ? 36 : 16, right: 48, bottom: 44, left: 120}),
    ...margin
  };

  // ---- derive steps with running totals: a..b is the span of each bar along the value axis
  const toNum = (v) => (v == null || v === "" ? NaN : +v);
  const isTotal = (d) => !!total && (d[total] === true || /^(true|yes|y|1)$/i.test(String(d[total])));
  const rows = [];
  const push = (r) => rows.push({...r, i: rows.length});
  let run = 0;
  for (const d of data) {
    const v = toNum(d[value]), name = String(d[category]);
    if (isTotal(d)) {
      const level = Number.isFinite(v) ? v : run;                // no value: show the running total
      push({name, kind: "total", a: 0, b: level, v: level, run: level});
      run = level;
    } else if (Number.isFinite(v)) {
      push({name, kind: v < 0 ? "down" : "up", a: run, b: run + v, v, run: run + v});
      run += v;
    }
  }
  if (endLabel != null) push({name: String(endLabel), kind: "total", a: 0, b: run, v: run, run});
  if (!rows.length) throw new Error(`waterfallChart: column ${JSON.stringify(value)} has no numeric values`);

  // ---- geometry
  const W = width, H = height;
  const innerW = W - m.left - m.right, innerH = H - m.top - m.bottom;

  // labels point in the direction of each bar; keep the ones pointing down clear of the category axis
  const pointsUp = (r) => r.kind === "up" || (r.kind === "total" && r.b >= 0);
  const [lo, hi] = d3.extent(rows.flatMap((r) => [r.a, r.b]).concat(0));
  const perPx = (hi - lo || 1) / (vertical ? innerH : innerW);
  const roomBelow = showValues && rows.some((r) => !pointsUp(r) && Math.min(r.a, r.b) <= lo) ? (vertical ? 22 : 40) * perPx : 0;
  const dom = domain ?? [lo - roomBelow, hi === lo ? lo + 1 : hi];
  const vsBase = d3.scaleLinear(dom, vertical ? [H - m.bottom, m.top] : [m.left, W - m.right]).clamp(true);
  const vs = domain ? vsBase : vsBase.nice();
  const cs = d3.scaleBand(d3.range(rows.length), vertical ? [m.left, W - m.right] : [m.top, H - m.bottom])
    .paddingInner(padding).paddingOuter(padding / 2);       // keyed by position, so repeated names are fine
  const bw = cs.bandwidth();

  const color = d3.scaleOrdinal(Object.values(KIND), colors);
  const fillOf = (r) => color(KIND[r.kind]);

  // position and length of a bar along the value axis; t in [0,1] grows it from its starting level
  const span = (r, t) => {
    const end = r.a + (r.b - r.a) * t;
    const p = vs(r.a), q = vs(end), len = Math.abs(q - p);
    return [Math.min(p, q), t < 1 ? len : Math.max(1, len)];
  };
  const posAttr = vertical ? "y" : "x", lenAttr = vertical ? "height" : "width";

  const {root, svg, tip} = createChart(W, H);
  const unit = unitOf(valueLabel);
  const tipHtml = (r) => r.kind === "total"
    ? `<b>${r.name}</b><br>${valueFormat(r.v)}${unit}`
    : `<b>${r.name}</b><br>${deltaFormat(r.v)}${unit}<br>total after: ${valueFormat(r.run)}${unit}` +
      (r.a ? `<br>${pctFormat(r.v / Math.abs(r.a))} vs ${valueFormat(r.a)}` : "");

  // ---- value axis (with gridlines)
  const valueAxis = svg.append("g");
  if (vertical) {
    valueAxis.attr("transform", `translate(${m.left},0)`)
      .call(d3.axisLeft(vs).ticks(Math.max(2, Math.floor(innerH / 50))).tickFormat(valueFormat)
        .tickSize(showGrid ? -innerW : 0).tickPadding(8));
  } else {
    valueAxis.attr("transform", `translate(0,${H - m.bottom})`)
      .call(d3.axisBottom(vs).ticks(Math.max(2, Math.floor(innerW / 90))).tickFormat(valueFormat)
        .tickSize(showGrid ? -innerH : 0).tickPadding(8));
  }
  styleGridAxis(valueAxis, gridOpacity);

  // ---- category axis, plus a zero line when the bars cross zero
  const catAxis = svg.append("g");
  if (vertical) {
    catAxis.attr("transform", `translate(0,${H - m.bottom})`)
      .call(d3.axisBottom(cs).tickFormat((i) => rows[i].name).tickSize(0).tickPadding(10));
  } else {
    catAxis.attr("transform", `translate(${m.left},0)`)
      .call(d3.axisLeft(cs).tickFormat((i) => rows[i].name).tickSize(0).tickPadding(10));
  }
  styleCategoryAxis(catAxis);

  const [d0, d1] = vs.domain();
  if (d0 < 0 && d1 > 0) {
    catAxis.select(".domain").remove();                      // the zero line is the baseline instead
    svg.append("line")
      .attr("x1", vertical ? m.left : vs(0)).attr("x2", vertical ? W - m.right : vs(0))
      .attr("y1", vertical ? vs(0) : m.top).attr("y2", vertical ? vs(0) : H - m.bottom)
      .attr("stroke", "currentColor").attr("stroke-opacity", 0.3);
  }

  axisTitle(svg, axisLabel, {
    x: vertical ? 4 : W - m.right, y: vertical ? m.top - 12 : H - 4, anchor: vertical ? "start" : "end"
  });
  if (showLegend) {
    const present = Object.values(KIND).filter((n) => rows.some((r) => KIND[r.kind] === n));
    drawLegend(svg, present, color, {x: m.left});
  }

  // ---- connectors: from the end of each bar to the start of the next, at the running total
  if (showConnectors) {
    const conns = rows.slice(0, -1);
    const lines = svg.append("g").selectAll("line").data(conns).join("line")
      .attr("x1", (r) => (vertical ? cs(r.i) + bw : vs(r.run)))
      .attr("x2", (r) => (vertical ? cs(r.i + 1) : vs(r.run)))
      .attr("y1", (r) => (vertical ? vs(r.run) : cs(r.i) + bw))
      .attr("y2", (r) => (vertical ? vs(r.run) : cs(r.i + 1)))
      .attr("stroke", "currentColor").attr("stroke-opacity", 0.45).attr("stroke-dasharray", "3 3");
    fadeIn(lines, animate, {delay: (r) => r.i * 80 + duration * 0.5});
  }

  // ---- bars
  const bars = svg.append("g").selectAll("rect").data(rows).join("rect")
    .attr(vertical ? "x" : "y", (r) => cs(r.i))
    .attr(vertical ? "width" : "height", bw)
    .attr(posAttr, (r) => span(r, animate ? 0 : 1)[0])
    .attr(lenAttr, (r) => span(r, animate ? 0 : 1)[1])
    .attr("rx", radius)
    .attr("fill", fillOf)
    .style("cursor", "default")
    .on("mousemove", (event, r) => tip.show(event, tipHtml(r)))
    .on("mouseleave", tip.hide);

  if (animate) {
    bars.transition().duration(duration).delay((r) => r.i * 80).ease(d3.easeCubicOut)
      .attrTween(posAttr, (r) => (t) => span(r, t)[0])
      .attrTween(lenAttr, (r) => (t) => span(r, t)[1]);
  }

  // ---- value labels: beyond the end of each bar, in the direction it points
  if (showValues) {
    const labs = rows.map((r) => {
      const up = pointsUp(r);
      const edge = up ? vs(Math.max(r.a, r.b)) : vs(Math.min(r.a, r.b));
      const mid = cs(r.i) + bw / 2;
      return {
        r, text: r.kind === "total" ? valueFormat(r.v) : deltaFormat(r.v),
        x: vertical ? mid : edge + (up ? 6 : -6), y: vertical ? edge + (up ? -10 : 10) : mid,
        anchor: vertical ? "middle" : up ? "start" : "end"
      };
    });
    const labels = svg.append("g").selectAll("text").data(labs).join("text")
      .attr("x", (l) => l.x).attr("y", (l) => l.y)
      .attr("text-anchor", (l) => l.anchor).attr("dominant-baseline", "middle")
      .attr("fill", "currentColor").attr("font-size", 12).attr("font-weight", 600)
      .attr("pointer-events", "none")
      .text((l) => l.text);
    fadeIn(labels, animate, {delay: (l) => l.r.i * 80 + duration * 0.6, duration: 350});
  }

  return root.node();
}