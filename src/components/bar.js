import * as d3 from "npm:d3";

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
  colors = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2"], // repeats if more series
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
  const columns = Object.keys(data[0] ?? {});
  if (!category || !columns.includes(category)) {
    throw new Error(`barChart: category column ${JSON.stringify(category)} not found; columns are ${columns.join(", ")}`);
  }
  if (!value || !columns.includes(value)) {
    throw new Error(`barChart: pass { value: "<column>" }; got ${JSON.stringify(value)}, columns are ${columns.join(", ")}`);
  }
  if (series && !columns.includes(series)) {
    throw new Error(`barChart: series column ${JSON.stringify(series)} not found; columns are ${columns.join(", ")}`);
  }
  if (!["stacked", "grouped", "percent"].includes(mode)) {
    throw new Error(`barChart: mode must be "stacked", "grouped" or "percent"; got ${JSON.stringify(mode)}`);
  }
  if (!["vertical", "horizontal"].includes(orient)) {
    throw new Error(`barChart: orient must be "vertical" or "horizontal"; got ${JSON.stringify(orient)}`);
  }
  if (![null, "asc", "desc"].includes(sort)) {
    throw new Error(`barChart: sort must be null, "asc" or "desc"; got ${JSON.stringify(sort)}`);
  }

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

  const root = d3.create("div").style("position", "relative").style("max-width", `${W}px`);
  const svg = root.append("svg")
    .attr("viewBox", [0, 0, W, H])
    .attr("width", "100%")
    .style("font", "13px system-ui, sans-serif")
    .style("overflow", "visible");

  const tip = root.append("div")
    .style("position", "absolute").style("pointer-events", "none").style("opacity", 0)
    .style("background", "var(--theme-background, #fff)").style("color", "var(--theme-foreground, #111)")
    .style("border", "1px solid #cbd5e1").style("border-radius", "6px")
    .style("padding", "6px 10px").style("font-size", "12px")
    .style("box-shadow", "0 2px 8px rgba(0,0,0,.15)").style("z-index", 10);

  const unit = valueLabel ? " " + valueLabel : "";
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
  valueAxis.select(".domain").remove();
  valueAxis.selectAll("text").attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px");
  valueAxis.selectAll(".tick line").attr("stroke", "currentColor").attr("stroke-opacity", gridOpacity);

  // ---- category axis
  const catAxis = svg.append("g");
  if (vertical) {
    catAxis.attr("transform", `translate(0,${H - m.bottom})`).call(d3.axisBottom(cs).tickSize(0).tickPadding(10));
  } else {
    catAxis.attr("transform", `translate(${m.left},0)`).call(d3.axisLeft(cs).tickSize(0).tickPadding(10));
  }
  catAxis.selectAll("text").attr("fill", "currentColor").style("font-size", "12px");
  catAxis.select(".domain").attr("stroke", "currentColor").attr("stroke-opacity", 0.3);

  if (axisLabel) {
    svg.append("text")
      .attr("x", vertical ? 4 : W - m.right).attr("y", vertical ? m.top - 12 : H - 4)
      .attr("text-anchor", vertical ? "start" : "end")
      .attr("fill", "currentColor").attr("fill-opacity", 0.75)
      .style("font-size", "12px").text(axisLabel);
  }

  // ---- legend
  if (series && showLegend) {
    const legend = svg.append("g").attr("transform", `translate(${m.left},12)`);
    let lx = 0;
    keys.forEach((k) => {
      const g = legend.append("g").attr("transform", `translate(${lx},0)`);
      g.append("rect").attr("y", -5).attr("width", 10).attr("height", 10).attr("rx", 2).attr("fill", color(k));
      g.append("text").attr("x", 16).attr("dy", "0.35em")
        .attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px").text(k);
      lx += 16 + String(k).length * 6.6 + 18;       // approximate text width
    });
  }

  // ---- bars
  const bars = svg.append("g").selectAll("path").data(segs).join("path")
    .attr("d", (s) => segPath(s, animate ? 0 : 1))
    .attr("fill", (s) => color(s.key))
    .attr("stroke", stacked ? "var(--theme-background, #fff)" : "none")
    .attr("stroke-width", 1)
    .style("cursor", "default")
    .on("mousemove", (event, s) => {
      const [mx, my] = d3.pointer(event, root.node());
      tip.style("opacity", 1).style("left", `${mx + 14}px`).style("top", `${my + 14}px`).html(tipHtml(s));
    })
    .on("mouseleave", () => tip.style("opacity", 0));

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
          fill: d3.lab(color(s.key)).l > 65 ? "#111" : "#fff"});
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
    .attr("opacity", animate ? 0 : 1)
    .text((d) => d.text);
  if (animate) {
    labels.transition().duration(350).delay((d) => d.row.i * 60 + duration * 0.6).attr("opacity", 1);
  }

  return root.node();
}