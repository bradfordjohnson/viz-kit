import * as d3 from "npm:d3";
import {
  PALETTE, columnsOf, requireColumn, requireOneOf, requireValue, parseAxis,
  createChart, styleAxis, styleGridAxis, axisTitle, drawLegend, fadeIn
} from "./shared.js";

/**
 * Data contract: array of objects, one row per point.
 *   { [x]: number | Date | date string, [y]: number, [size]?: number, [series]?: string, [label]?: string }
 *   x      = name of the column on the horizontal axis
 *   y      = name of the numeric column on the vertical axis
 *   size   = optional numeric column that sizes the points (bubble chart, area proportional to the value)
 *   series = optional dimension column; one color per distinct value
 *   label  = optional column naming each point (tooltip title and point labels)
 * Rows with a missing x or y are skipped, and so are non-positive values on a log axis.
 */
export function scatterChart(data, {
  x,                           // required: name of the column on the horizontal axis
  y,                           // required: name of the numeric column on the vertical axis
  series = null,               // optional: name of the dimension column that colors the points
  size = null,                 // optional: name of the numeric column that sizes the points
  label = null,                // optional: name of the column that names each point
  showLabels = false,          // false | true | N: label every point, or only the N most outlying
  trend = null,                // null | "linear": least-squares line per series
  xScale = "linear",           // "linear" | "log" (ignored when x is a date)
  yScale = "linear",           // "linear" | "log"
  xDomain = null,              // [min, max]; defaults to the nice()'d extent
  yDomain = null,              // [min, max]; defaults to the nice()'d extent
  xLabel = "",                 // optional title for the x axis
  yLabel = "",                 // optional title for the y axis
  width = 900,
  height = 480,
  margin = null,               // partial override, e.g. {right: 80}
  radius = 4,                  // point radius in px when there is no size column
  sizeRange = [3, 18],         // [min, max] point radius in px when sizing by a column
  colors = PALETTE,            // repeats if more series
  pointOpacity = 0.7,
  legend = "top",              // "top" | null (only with series)
  showGrid = true,
  gridOpacity = 0.1,
  xFormat = null,              // format for x ticks and tooltips; null picks a sensible default
  yFormat = d3.format(",.2~f"),
  sizeFormat = d3.format(",.2~f"),
  animate = true,
  duration = 700
} = {}) {
  const columns = columnsOf(data);
  requireValue("scatterChart", columns, x, "x");
  requireValue("scatterChart", columns, y, "y");
  if (series) requireColumn("scatterChart", columns, "series", series);
  if (size) requireColumn("scatterChart", columns, "size", size);
  if (label) requireColumn("scatterChart", columns, "label", label);
  requireOneOf("scatterChart", "trend", trend, [null, "linear"]);
  requireOneOf("scatterChart", "xScale", xScale, ["linear", "log"]);
  requireOneOf("scatterChart", "yScale", yScale, ["linear", "log"]);
  requireOneOf("scatterChart", "legend", legend, ["top", null, false]);
  if (typeof showLabels !== "boolean" && !(Number.isInteger(showLabels) && showLabels >= 0)) {
    throw new Error(`scatterChart: showLabels must be true, false or a whole number; got ${JSON.stringify(showLabels)}`);
  }
  if (showLabels && !label) {
    throw new Error(`scatterChart: showLabels needs a label column; pass { label: "<column>" }`);
  }

  const hasSeries = !!series, hasSize = !!size, hasLabel = !!label;
  const topLegend = hasSeries && legend === "top";
  const m = {top: topLegend ? 44 : 28, right: 24, bottom: 44, left: 56, ...margin};

  // ---- derive points
  const toNum = (v) => (v == null || v === "" ? NaN : +v);
  const usable = data.filter((d) =>
    d[x] != null && d[x] !== "" && !Number.isNaN(d[x]) && Number.isFinite(toNum(d[y])));
  const {isTime, toX} = parseAxis("scatterChart", "x", usable, x);
  const logX = xScale === "log" && !isTime, logY = yScale === "log";

  const pts = usable
    .map((d) => ({
      x: toX(d[x]), xv: +toX(d[x]), yv: toNum(d[y]),
      s: hasSize ? toNum(d[size]) : NaN,
      name: hasSeries ? d[series] : "",
      label: hasLabel ? d[label] : null
    }))
    .filter((p) => (!logX || p.xv > 0) && (!logY || p.yv > 0));
  if (!pts.length) throw new Error(`scatterChart: no plottable points in columns ${JSON.stringify(x)} and ${JSON.stringify(y)}`);

  // ---- geometry
  const W = width, H = height;
  const innerW = W - m.left - m.right, innerH = H - m.top - m.bottom;

  const widen = ([a, b], log) => (a === b ? (log ? [a / 2, b * 2] : [a - 1, b + 1]) : [a, b]);
  const xs = (isTime ? d3.scaleUtc() : logX ? d3.scaleLog() : d3.scaleLinear())
    .domain(xDomain ?? widen(d3.extent(pts, (p) => p.xv), logX)).range([m.left, W - m.right]);
  const ys = (logY ? d3.scaleLog() : d3.scaleLinear())
    .domain(yDomain ?? widen(d3.extent(pts, (p) => p.yv), logY)).range([H - m.bottom, m.top]);
  if (!xDomain) xs.nice();
  if (!yDomain) ys.nice();

  const names = hasSeries ? Array.from(new Set(pts.map((p) => p.name))) : [""];
  const color = d3.scaleOrdinal(names, colors);                      // cycles automatically
  const rs = d3.scaleSqrt([0, d3.max(pts, (p) => (Number.isFinite(p.s) ? p.s : 0)) || 1], sizeRange);
  pts.forEach((p) => {
    p.px = xs(p.xv);
    p.py = ys(p.yv);
    p.r = hasSize ? (Number.isFinite(p.s) ? rs(Math.max(0, p.s)) : sizeRange[0]) : radius;
  });

  const {root, svg, tip} = createChart(W, H);
  const fx = xFormat ?? (isTime ? d3.utcFormat("%b %-d, %Y") : d3.format(",.2~f"));
  const tipHtml = (p) =>
    (p.label != null ? `<b>${p.label}</b><br>` : hasSeries ? `<b>${p.name}</b><br>` : "") +
    (hasLabel && hasSeries ? `${series}: ${p.name}<br>` : "") +
    `${x}: ${fx(p.x)}<br>${y}: ${yFormat(p.yv)}` +
    (hasSize && Number.isFinite(p.s) ? `<br>${size}: ${sizeFormat(p.s)}` : "");

  // ---- axes (gridlines in both directions)
  const nX = Math.max(2, Math.floor(innerW / 90)), nY = Math.max(2, Math.floor(innerH / 50));
  const logFormat = (scale, fmt, n) => scale.tickFormat(n, fmt ?? ",");   // thins crowded labels on log axes
  const yTick = logY ? logFormat(ys, yFormat, nY) : yFormat;
  const xTick = logX ? logFormat(xs, xFormat, nX) : xFormat;

  const yAxis = svg.append("g").attr("transform", `translate(${m.left},0)`)
    .call(d3.axisLeft(ys).ticks(nY).tickFormat(yTick).tickSize(showGrid ? -innerW : 0).tickPadding(8));
  styleGridAxis(yAxis, gridOpacity);

  const xAxis = svg.append("g").attr("transform", `translate(0,${H - m.bottom})`)
    .call(d3.axisBottom(xs).ticks(nX).tickFormat(xTick).tickSize(showGrid ? -innerH : 6).tickPadding(8));
  styleAxis(xAxis);
  if (showGrid) xAxis.selectAll(".tick line").attr("stroke-opacity", gridOpacity);

  // on log axes, only the labeled ticks keep a gridline
  if (logY) yAxis.selectAll(".tick").filter((d) => !yTick(d)).remove();
  if (logX) xAxis.selectAll(".tick").filter((d) => !xTick(d)).remove();

  axisTitle(svg, xLabel, {x: W - m.right, y: H - 4, anchor: "end"});
  axisTitle(svg, yLabel, {x: 4, y: m.top - 12});
  if (topLegend) drawLegend(svg, names, color, {x: m.left, shape: "dot"});

  // ---- trend lines (least squares; fitted in log space on log axes so they stay straight)
  if (trend) {
    const tx = (v) => (logX ? Math.log(v) : v), ty = (v) => (logY ? Math.log(v) : v);
    const bx = (v) => (logX ? Math.exp(v) : v), by = (v) => (logY ? Math.exp(v) : v);
    const lines = names.map((n) => {
      const g = pts.filter((p) => p.name === n);
      const X = g.map((p) => tx(p.xv)), Y = g.map((p) => ty(p.yv));
      const mx = d3.mean(X), my = d3.mean(Y), sxx = d3.sum(X, (v) => (v - mx) ** 2);
      if (g.length < 2 || !sxx) return null;
      const b = d3.sum(X, (v, i) => (v - mx) * (Y[i] - my)) / sxx, a = my - b * mx;
      const lo = d3.min(X), hi = d3.max(X);
      return {name: n, d: d3.line()(d3.range(61).map((k) => {
        const t = lo + ((hi - lo) * k) / 60;
        return [xs(bx(t)), ys(by(a + b * t))];
      }))};
    }).filter(Boolean);

    const trendSel = svg.append("g").selectAll("path").data(lines).join("path")
      .attr("d", (l) => l.d).attr("fill", "none")
      .attr("stroke", (l) => color(l.name)).attr("stroke-width", 1.5).attr("stroke-dasharray", "6 4")
      .attr("pointer-events", "none");
    fadeIn(trendSel, animate, {delay: duration * 0.5});
  }

  // ---- points (biggest first so small bubbles stay on top)
  const drawn = hasSize ? pts.slice().sort((a, b) => b.r - a.r) : pts;
  const dots = svg.append("g").selectAll("circle").data(drawn).join("circle")
    .attr("cx", (p) => p.px).attr("cy", (p) => p.py).attr("r", (p) => (animate ? 0 : p.r))
    .attr("fill", (p) => color(p.name)).attr("fill-opacity", pointOpacity)
    .attr("stroke", "var(--theme-background, #fff)").attr("stroke-width", 1);
  if (animate) {
    dots.transition().duration(duration).delay((p, i) => Math.min(i * 4, 500)).ease(d3.easeCubicOut)
      .attr("r", (p) => p.r);
  }

  // ---- point labels: all of them, or the N points furthest from the center of the cloud
  if (showLabels) {
    const cx = d3.mean(pts, (p) => p.px), cy = d3.mean(pts, (p) => p.py);
    const labeled = showLabels === true ? pts
      : pts.slice().sort((a, b) => Math.hypot(b.px - cx, b.py - cy) - Math.hypot(a.px - cx, a.py - cy)).slice(0, showLabels);
    const flip = (p) => p.px + p.r + 8 + String(p.label).length * 6.6 > W - m.right;   // keep text inside the chart

    // nudge labels down when they would overlap another label (they only collide if their x ranges overlap)
    const items = labeled.map((p) => {
      const w = String(p.label).length * 6.6, f = flip(p);
      const lx = f ? p.px - p.r - 4 : p.px + p.r + 4;
      return {p, lx, anchor: f ? "end" : "start", x0: f ? lx - w : lx, x1: f ? lx : lx + w, y: p.py};
    }).sort((a, b) => a.p.py - b.p.py);
    const placed = [];
    for (const it of items) {
      for (let moved = true, n = 0; moved && n < 20; n++) {
        moved = false;
        for (const q of placed) {
          if (it.x0 < q.x1 && q.x0 < it.x1 && Math.abs(it.y - q.y) < 14) { it.y = q.y + 14; moved = true; }
        }
      }
      placed.push(it);
    }

    const labels = svg.append("g").selectAll("text").data(items).join("text")
      .attr("x", (it) => it.lx).attr("y", (it) => it.y)
      .attr("text-anchor", (it) => it.anchor).attr("dominant-baseline", "middle")
      .attr("font-size", 12).attr("fill", "currentColor").attr("pointer-events", "none")
      .attr("stroke", "var(--theme-background, #fff)").attr("stroke-width", 3).attr("paint-order", "stroke")
      .text((it) => it.p.label);
    fadeIn(labels, animate, {delay: duration * 0.8});
  }

  // ---- hover: snap to the nearest point so small points are easy to hit
  const delaunay = d3.Delaunay.from(pts, (p) => p.px, (p) => p.py);
  const ring = svg.append("circle").attr("fill", "none").attr("stroke", "currentColor").attr("stroke-width", 1.5)
    .attr("pointer-events", "none").style("display", "none");
  const hide = () => { ring.style("display", "none"); tip.hide(); };

  svg.append("rect")
    .attr("x", m.left).attr("y", m.top).attr("width", innerW).attr("height", innerH)
    .attr("fill", "none").attr("pointer-events", "all")
    .on("pointermove", (event) => {
      const [px, py] = d3.pointer(event);
      const p = pts[delaunay.find(px, py)];
      if (!p || Math.hypot(p.px - px, p.py - py) > Math.max(p.r + 10, 24)) return hide();
      ring.style("display", null).attr("cx", p.px).attr("cy", p.py).attr("r", p.r + 2.5);
      tip.show(event, tipHtml(p));
    })
    .on("pointerleave", hide);

  return root.node();
}