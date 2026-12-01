import * as d3 from "npm:d3";
import {
  PALETTE, columnsOf, requireColumn, requireOneOf, requireValue,
  createChart, unitOf, styleGridAxis, styleCategoryAxis, axisTitle, drawLegend, fadeIn, ink
} from "./shared.js";

/**
 * Data contract: array of objects, one row per category (or per category x series).
 *   { [category]: string, [value]: number, [series]?: string }
 *   category = name of the dimension column (one bar or stack per distinct value)
 *   value    = name of the metric column that sizes the bars (assumes non-negative values)
 *   series   = optional name of a second dimension column; one segment (or bar) per distinct value
 * Rows that share a category (and series) are summed. Totals, shares and stack positions are derived here.
 */
export function barChart(data, {
  category = "category",       // name of the dimension column that labels each bar
  value,                       // required: name of the metric column that sizes the bars
  series = null,               // optional: name of the dimension column that splits each bar
  mode = "stacked",            // "stacked" | "grouped" | "percent" (ignored without series)
  orient = "vertical",         // "vertical" | "horizontal"
  sort = null,                 // null (data order) | "asc" | "desc" (by total)
  valueLabel = "",             // optional text after the number in the tooltip
  axisLabel = "",              // optional title for the value axis
  width = 900,
  height = 420,
  margin = null,               // partial override, e.g. {left: 200}; defaults depend on orient
  padding = 0.25,              // space between bars, as a fraction of the band
  radius = 4,                  // corner radius on the outer end of each bar
  max = null,                  // fixed top of the value axis; null derives it from the data
  colors = PALETTE,            // repeats if more series
  gridOpacity = 0.1,
  showGrid = true,
  showValues = true,           // value labels on bars (inside segments when stacked)
  showTotals = true,           // stack totals (stacked mode only)
  showLegend = true,           // legend (only when series is set)
  valueFormat = d3.format(","),
  pctFormat = d3.format(".0%"),
  animate = true,
  duration = 700
} = {}) {
  const columns = columnsOf(data);
  requireColumn("barChart", columns, "category", category);
  requireValue("barChart", columns, value);
  if (series) requireColumn("barChart", columns, "series", series);
  requireOneOf("barChart", "mode", mode, ["stacked", "grouped", "percent"]);
  requireOneOf("barChart", "orient", orient, ["vertical", "horizontal"]);
  requireOneOf("barChart", "sort", sort, [null, "asc", "desc"]);

  const vertical = orient === "vertical";
  const grouped = !!series && mode === "grouped";
  const pct = !!series && mode === "percent";
  const stacked = !!series && mode !== "grouped";     // "stacked" and "percent"

  const m = {
    ...(vertical
      ? {top: series ? 44 : 28, right: 16, bottom: 36, left: 56}
      : {top: series ? 36 : 16, right: 48, bottom: 44, left: 120}),
    ...margin
  };

  // ---- derive per-category totals and per-series parts
  const cats = Array.from(new Set(data.map((d) => d[category])));
  const keys = series ? Array.from(new Set(data.map((d) => d[series]))) : [""];
  const cell = d3.rollup(data, (v) => d3.sum(v, (d) => +d[value]), (d) => d[category], (d) => (series ? d[series] : ""));

  const rows = cats.map((name) => {
    const parts = keys.map((key) => ({key, v: cell.get(name)?.get(key) ?? 0}));
    return {name, parts, total: d3.sum(parts, (p) => p.v)};
  });
  if (sort) rows.sort((a, b) => (sort === "asc" ? d3.ascending(a.total, b.total) : d3.descending(a.total, b.total)));
  rows.forEach((r, i) => (r.i = i));

  // segments: a..b is the span along the value axis, in data units (or 0..1 for percent)
  rows.forEach((r) => {
    let acc = 0;
    const last = r.parts.map((p) => p.v > 0).lastIndexOf(true);
    r.segs = r.parts.map((p, k) => {
      const share = r.total ? p.v / r.total : 0;
      let a = 0, b = p.v;
      if (pct) { a = acc; b = acc + share; acc = b; }
      else if (stacked) { a = acc; b = acc + p.v; acc = b; }
      return {row: r, key: p.key, v: p.v, a, b, round: !stacked || k === last};
    }).filter((s) => s.v > 0);
  });
  const segs = rows.flatMap((r) => r.segs);

  const vMax = (max ?? (pct ? 1
    : stacked ? d3.max(rows, (r) => r.total)
    : d3.max(rows, (r) => d3.max(r.parts, (p) => p.v)))) || 1;

  // ---- geometry
  const W = width, H = height;
  const innerW = W - m.left - m.right, innerH = H - m.top - m.bottom;

  const cs = d3.scaleBand(rows.map((r) => r.name), vertical ? [m.left, W - m.right] : [m.top, H - m.bottom])
    .paddingInner(padding).paddingOuter(padding / 2);
  const inner = grouped ? d3.scaleBand(keys, [0, cs.bandwidth()]).paddingInner(0.1) : null;
  const vsBase = d3.scaleLinear([0, vMax], vertical ? [H - m.bottom, m.top] : [m.left, W - m.right]);
  const vs = max == null ? vsBase.nice() : vsBase;
  const color = d3.scaleOrdinal(keys, colors);                       // cycles automatically

  const c0 = (s) => cs(s.row.name) + (grouped ? inner(s.key) : 0);   // start of the bar across the value axis
  const thick = () => (grouped ? inner.bandwidth() : cs.bandwidth());
  const P = (val, c) => (vertical ? `${c},${val}` : `${val},${c}`);  // (value, cross) -> "x,y"

  // bar path: square at the base, rounded at the tip when s.round; t in [0,1] grows it from the baseline
  const segPath = (s, t) => {
    const p = c0(s), th = thick();
    const v0 = vs(s.a * t), v1 = vs(s.b * t);
    const dir = Math.sign(v1 - v0);
    const r = s.round ? Math.min(radius, th / 2, Math.abs(v1 - v0)) : 0;
    return `M${P(v0, p)}L${P(v1 - dir * r, p)}Q${P(v1, p)} ${P(v1, p + r)}` +
           `L${P(v1, p + th - r)}Q${P(v1, p + th)} ${P(v1 - dir * r, p + th)}L${P(v0, p + th)}Z`;
  };

  const {root, svg, tip} = createChart(W, H);
  const unit = unitOf(valueLabel);
  const tipHtml = (s) =>
    `<b>${s.row.name}</b><br>${series ? `${s.key}: ` : ""}${valueFormat(s.v)}${unit}` +
    (stacked ? `<br>${pctFormat(s.row.total ? s.v / s.row.total : 0)} of ${valueFormat(s.row.total)} total` : "");

  // ---- value axis (with gridlines)
  const valueAxis = svg.append("g");
  const fmt = pct ? pctFormat : valueFormat;
  if (vertical) {
    valueAxis.attr("transform", `translate(${m.left},0)`)
      .call(d3.axisLeft(vs).ticks(Math.max(2, Math.floor(innerH / 50))).tickFormat(fmt)
        .tickSize(showGrid ? -innerW : 0).tickPadding(8));
  } else {
    valueAxis.attr("transform", `translate(0,${H - m.bottom})`)
      .call(d3.axisBottom(vs).ticks(Math.max(2, Math.floor(innerW / 90))).tickFormat(fmt)
        .tickSize(showGrid ? -innerH : 0).tickPadding(8));
  }
  styleGridAxis(valueAxis, gridOpacity);

  // ---- category axis
  const catAxis = svg.append("g");
  if (vertical) {
    catAxis.attr("transform", `translate(0,${H - m.bottom})`).call(d3.axisBottom(cs).tickSize(0).tickPadding(10));
  } else {
    catAxis.attr("transform", `translate(${m.left},0)`).call(d3.axisLeft(cs).tickSize(0).tickPadding(10));
  }
  styleCategoryAxis(catAxis);

  axisTitle(svg, axisLabel, {
    x: vertical ? 4 : W - m.right, y: vertical ? m.top - 12 : H - 4, anchor: vertical ? "start" : "end"
  });
  if (series && showLegend) drawLegend(svg, keys, color, {x: m.left});

  // ---- bars
  const bars = svg.append("g").selectAll("path").data(segs).join("path")
    .attr("d", (s) => segPath(s, animate ? 0 : 1))
    .attr("fill", (s) => color(s.key))
    .attr("stroke", stacked ? "var(--theme-background, #fff)" : "none")
    .attr("stroke-width", 1)
    .style("cursor", "default")
    .on("mousemove", (event, s) => tip.show(event, tipHtml(s)))
    .on("mouseleave", tip.hide);

  if (animate) {
    bars.transition().duration(duration).delay((s) => s.row.i * 60).ease(d3.easeCubicOut)
      .attrTween("d", (s) => (t) => segPath(s, t));
  }

  // ---- labels: inside segments when stacked, at the bar end otherwise, plus stack totals
  const labs = [];
  if (showValues) {
    for (const s of segs) {
      const th = thick(), mid = c0(s) + th / 2;
      if (stacked) {
        const text = pct ? pctFormat(s.b - s.a) : valueFormat(s.v);
        const len = Math.abs(vs(s.b) - vs(s.a)), tw = text.length * 7;
        const fits = vertical ? len >= 16 && th >= tw + 4 : len >= tw + 8 && th >= 16;
        if (!fits) continue;
        const v = vs((s.a + s.b) / 2);
        labs.push({row: s.row, text, x: vertical ? mid : v, y: vertical ? v : mid, anchor: "middle",
          fill: ink(color(s.key))});
      } else {
        const text = valueFormat(s.v);
        if (vertical && th < text.length * 7 - 6) continue;
        labs.push({row: s.row, text, x: vertical ? mid : vs(s.b) + 6, y: vertical ? vs(s.b) - 10 : mid,
          anchor: vertical ? "middle" : "start", fill: "currentColor"});
      }
    }
  }
  if (stacked && !pct && showTotals) {
    for (const r of rows) {
      const mid = cs(r.name) + cs.bandwidth() / 2;
      labs.push({row: r, text: valueFormat(r.total), x: vertical ? mid : vs(r.total) + 6, y: vertical ? vs(r.total) - 10 : mid,
        anchor: vertical ? "middle" : "start", fill: "currentColor"});
    }
  }

  const labels = svg.append("g").selectAll("text").data(labs).join("text")
    .attr("x", (d) => d.x).attr("y", (d) => d.y)
    .attr("text-anchor", (d) => d.anchor).attr("dominant-baseline", "middle")
    .attr("fill", (d) => d.fill).attr("font-size", 12).attr("font-weight", 600)
    .attr("pointer-events", "none")
    .text((d) => d.text);
  fadeIn(labels, animate, {delay: (d) => d.row.i * 60 + duration * 0.6, duration: 350});

  return root.node();
}