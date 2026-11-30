import * as d3 from "npm:d3";

const CURVES = {
  linear: d3.curveLinear,
  monotone: d3.curveMonotoneX,
  natural: d3.curveNatural,
  step: d3.curveStepAfter
};

/**
 * Data contract: array of objects, one row per point.
 *   { [x]: Date | number | date string, [value]: number, [series]?: string }
 *   x      = name of the horizontal column (dates get a UTC time axis, numbers a linear axis)
 *   value  = name of the metric column plotted on the y axis
 *   series = optional name of the dimension column; one line per distinct value
 * Rows are sorted by x within each series. Missing values (null/NaN) leave a gap in the line.
 */
export function lineChart(data, {
  x = "x",                     // name of the column on the horizontal axis (Date, number, or date string)
  value,                       // required: name of the metric column on the y axis
  series = null,               // optional: name of the dimension column, one line per distinct value
  curve = "linear",            // "linear" | "monotone" | "natural" | "step"
  area = false,                // fill under each line
  zero = true,                 // start the y axis at 0 (or at the lowest value if negative)
  domain = null,               // [min, max] for the y axis; overrides zero
  legend = "top",              // "top" | "end" (direct labels at the line ends) | null
  valueLabel = "",             // optional text after the number in the tooltip
  axisLabel = "",              // optional title for the y axis
  width = 900,
  height = 420,
  margin = null,               // partial override, e.g. {right: 140}; defaults depend on legend
  colors = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2"], // repeats if more series
  strokeWidth = 2,
  areaOpacity = 0.15,
  showPoints = false,
  pointRadius = 3,
  showGrid = true,
  gridOpacity = 0.1,
  valueFormat = d3.format(","),
  xFormat = null,              // format for x ticks and tooltip; null picks a sensible default
  animate = true,
  duration = 900
} = {}) {
  const columns = Object.keys(data[0] ?? {});
  if (!x || !columns.includes(x)) {
    throw new Error(`lineChart: x column ${JSON.stringify(x)} not found; columns are ${columns.join(", ")}`);
  }
  if (!value || !columns.includes(value)) {
    throw new Error(`lineChart: pass { value: "<column>" }; got ${JSON.stringify(value)}, columns are ${columns.join(", ")}`);
  }
  if (series && !columns.includes(series)) {
    throw new Error(`lineChart: series column ${JSON.stringify(series)} not found; columns are ${columns.join(", ")}`);
  }
  if (!(curve in CURVES)) {
    throw new Error(`lineChart: curve must be one of ${Object.keys(CURVES).join(", ")}; got ${JSON.stringify(curve)}`);
  }
  if (![ "top", "end", null, false ].includes(legend)) {
    throw new Error(`lineChart: legend must be "top", "end" or null; got ${JSON.stringify(legend)}`);
  }

  const hasSeries = !!series;
  const topLegend = hasSeries && legend === "top";
  const endLegend = hasSeries && legend === "end";
  const m = {
    top: topLegend ? 44 : 28,
    right: endLegend ? 110 : 24,
    bottom: 32,
    left: 56,
    ...margin
  };

  // ---- parse x: numbers stay numbers, everything else is read as a date
  const numeric = data.every((d) => typeof d[x] === "number");
  const isTime = !numeric;
  const toX = (v) => (numeric || v instanceof Date ? v : new Date(v));
  const badX = data.find((d) => !Number.isFinite(+toX(d[x])));
  if (badX) {
    throw new Error(`lineChart: x column ${JSON.stringify(x)} has a value that is not a date or number: ${JSON.stringify(badX[x])}`);
  }
  const toV = (v) => (v == null || v === "" ? NaN : +v);
  const defined = (p) => Number.isFinite(p.v);

  // ---- derive one row per series
  const names = hasSeries ? Array.from(new Set(data.map((d) => d[series]))) : [""];
  const rows = names.map((name, i) => {
    const pts = data
      .filter((d) => (hasSeries ? d[series] === name : true))
      .map((d) => ({x: toX(d[x]), xv: +toX(d[x]), v: toV(d[value])}))
      .sort((a, b) => d3.ascending(a.xv, b.xv));
    return {i, name, pts, byX: new Map(pts.map((p) => [p.xv, p]))};
  });

  const allV = rows.flatMap((r) => r.pts.filter(defined).map((p) => p.v));
  if (!allV.length) {
    throw new Error(`lineChart: column ${JSON.stringify(value)} has no numeric values`);
  }
  const [vMin, vMax] = d3.extent(allV);
  const yDom = domain ?? [zero ? Math.min(0, vMin) : vMin, vMax];
  if (yDom[0] === yDom[1]) yDom[1] = yDom[0] + 1;

  // ---- geometry
  const W = width, H = height;
  const innerW = W - m.left - m.right, innerH = H - m.top - m.bottom;

  const xs = (isTime ? d3.scaleUtc : d3.scaleLinear)(
    d3.extent(rows.flatMap((r) => r.pts.map((p) => p.x))), [m.left, W - m.right]);
  const ysBase = d3.scaleLinear(yDom, [H - m.bottom, m.top]);
  const ys = domain ? ysBase : ysBase.nice();
  const color = d3.scaleOrdinal(rows.map((r) => r.name), colors);   // cycles automatically
  const baseline = ys(Math.min(Math.max(0, ys.domain()[0]), ys.domain()[1]));

  const crv = CURVES[curve];
  const lineGen = d3.line().defined(defined).curve(crv).x((p) => xs(p.x)).y((p) => ys(p.v));
  const areaGen = d3.area().defined(defined).curve(crv).x((p) => xs(p.x)).y0(baseline).y1((p) => ys(p.v));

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
  const tipX = xFormat ?? (isTime ? d3.utcFormat("%b %-d, %Y") : d3.format(".10~g"));

  // ---- y axis (with gridlines)
  const yAxis = svg.append("g").attr("transform", `translate(${m.left},0)`)
    .call(d3.axisLeft(ys).ticks(Math.max(2, Math.floor(innerH / 50))).tickFormat(valueFormat)
      .tickSize(showGrid ? -innerW : 0).tickPadding(8));
  yAxis.select(".domain").remove();
  yAxis.selectAll("text").attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px");
  yAxis.selectAll(".tick line").attr("stroke", "currentColor").attr("stroke-opacity", gridOpacity);

  // ---- x axis
  const xAxis = svg.append("g").attr("transform", `translate(0,${H - m.bottom})`)
    .call(d3.axisBottom(xs).ticks(Math.max(2, Math.floor(innerW / 90))).tickFormat(xFormat)
      .tickSizeOuter(0).tickPadding(8));
  xAxis.selectAll("text").attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px");
  xAxis.selectAll("line, path").attr("stroke", "currentColor").attr("stroke-opacity", 0.3);

  if (axisLabel) {
    svg.append("text")
      .attr("x", 4).attr("y", m.top - 12)
      .attr("text-anchor", "start")
      .attr("fill", "currentColor").attr("fill-opacity", 0.75)
      .style("font-size", "12px").text(axisLabel);
  }

  // ---- legend (top)
  if (topLegend) {
    const lg = svg.append("g").attr("transform", `translate(${m.left},12)`);
    let lx = 0;
    names.forEach((n) => {
      const g = lg.append("g").attr("transform", `translate(${lx},0)`);
      g.append("rect").attr("y", -1.5).attr("width", 14).attr("height", 3).attr("rx", 1.5).attr("fill", color(n));
      g.append("text").attr("x", 20).attr("dy", "0.35em")
        .attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px").text(n);
      lx += 20 + String(n).length * 6.6 + 18;       // approximate text width
    });
  }

  // ---- plot group, clipped so the lines can be revealed left to right
  const clipId = `lc-${Math.random().toString(36).slice(2)}`;
  const clip = svg.append("clipPath").attr("id", clipId).append("rect")
    .attr("x", m.left - 8).attr("y", 0).attr("height", H)
    .attr("width", animate ? 0 : innerW + 16);
  const plot = svg.append("g").attr("clip-path", `url(#${clipId})`);

  if (area) {
    plot.append("g").selectAll("path").data(rows).join("path")
      .attr("d", (r) => areaGen(r.pts))
      .attr("fill", (r) => color(r.name)).attr("fill-opacity", areaOpacity);
  }

  plot.append("g").selectAll("path").data(rows).join("path")
    .attr("d", (r) => lineGen(r.pts))
    .attr("fill", "none")
    .attr("stroke", (r) => color(r.name))
    .attr("stroke-width", strokeWidth)
    .attr("stroke-linejoin", "round").attr("stroke-linecap", "round");

  if (showPoints) {
    plot.append("g").selectAll("circle")
      .data(rows.flatMap((r) => r.pts.filter(defined).map((p) => ({r, p})))).join("circle")
      .attr("cx", (d) => xs(d.p.x)).attr("cy", (d) => ys(d.p.v)).attr("r", pointRadius)
      .attr("fill", (d) => color(d.r.name))
      .attr("stroke", "var(--theme-background, #fff)").attr("stroke-width", 1.5);
  }

  if (animate) {
    clip.transition().duration(duration).ease(d3.easeCubicInOut).attr("width", innerW + 16);
  }

  // ---- end labels: name on line 1, last value on line 2, spread out so they don't overlap
  if (endLegend) {
    const items = rows.map((r) => {
      const dp = r.pts.filter(defined);
      const last = dp[dp.length - 1];
      return last ? {row: r, last, y: ys(last.v)} : null;
    }).filter(Boolean).sort((a, b) => a.y - b.y);

    const gapY = 30, lo = m.top, hi = H - m.bottom;
    items.forEach((d, i) => {
      d.ly = Math.max(d.y, lo);
      if (i && d.ly - items[i - 1].ly < gapY) d.ly = items[i - 1].ly + gapY;
    });
    for (let i = items.length - 1; i >= 0; i--) {
      const limit = i === items.length - 1 ? hi : items[i + 1].ly - gapY;
      items[i].ly = Math.min(items[i].ly, limit);
    }

    plot.append("g").selectAll("circle").data(items).join("circle")
      .attr("cx", (d) => xs(d.last.x)).attr("cy", (d) => d.y).attr("r", 3.5)
      .attr("fill", (d) => color(d.row.name));

    const lx = W - m.right + 10;
    const labels = svg.append("g").selectAll("text").data(items).join("text")
      .attr("x", lx).attr("y", (d) => d.ly)
      .attr("fill", "currentColor")
      .attr("opacity", animate ? 0 : 1);
    labels.append("tspan").attr("x", lx).attr("dy", "-0.2em")
      .attr("font-weight", 600).text((d) => d.row.name);
    labels.append("tspan").attr("x", lx).attr("dy", "1.3em")
      .attr("fill-opacity", 0.75).text((d) => valueFormat(d.last.v));
    if (animate) labels.transition().duration(400).delay(duration * 0.7).attr("opacity", 1);
  }

  // ---- hover: vertical rule, a dot on every line, one shared tooltip
  const xvals = Array.from(new Set(rows.flatMap((r) => r.pts.map((p) => p.xv)))).sort(d3.ascending);
  const dot = (c) =>
    `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${c};margin-right:6px"></span>`;

  const focus = svg.append("g").attr("pointer-events", "none").style("display", "none");
  const rule = focus.append("line").attr("y1", m.top).attr("y2", H - m.bottom)
    .attr("stroke", "currentColor").attr("stroke-opacity", 0.3);
  const dots = focus.selectAll("circle").data(rows).join("circle")
    .attr("r", 4.5).attr("fill", (r) => color(r.name))
    .attr("stroke", "var(--theme-background, #fff)").attr("stroke-width", 2);

  const hide = () => { focus.style("display", "none"); tip.style("opacity", 0); };

  svg.append("rect")
    .attr("x", m.left).attr("y", m.top).attr("width", innerW).attr("height", innerH)
    .attr("fill", "none").attr("pointer-events", "all")
    .on("pointermove", (event) => {
      const [px] = d3.pointer(event);
      const xv = xvals[d3.bisectCenter(xvals, +xs.invert(px))];
      const hits = rows.map((r) => ({r, p: r.byX.get(xv)})).filter((h) => h.p && defined(h.p));
      if (!hits.length) return hide();

      const cx = xs(hits[0].p.x);
      focus.style("display", null);
      rule.attr("x1", cx).attr("x2", cx);
      dots.attr("cx", cx)
        .attr("cy", (r) => { const h = hits.find((k) => k.r === r); return h ? ys(h.p.v) : null; })
        .attr("display", (r) => (hits.some((k) => k.r === r) ? null : "none"));

      const body = hits.slice().sort((a, b) => d3.descending(a.p.v, b.p.v))
        .map((h) => `<br>${hasSeries ? dot(color(h.r.name)) + h.r.name + ": " : ""}${valueFormat(h.p.v)}${unit}`)
        .join("");
      const [mx, my] = d3.pointer(event, root.node());
      tip.html(`<b>${tipX(hits[0].p.x)}</b>${body}`).style("opacity", 1);
      const tw = tip.node().offsetWidth;                          // flip to the left near the right edge
      const left = mx + 14 + tw > root.node().clientWidth ? mx - 14 - tw : mx + 14;
      tip.style("left", `${left}px`).style("top", `${my + 14}px`);
    })
    .on("pointerleave", hide);

  return root.node();
}