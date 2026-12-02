import * as d3 from "npm:d3";
import {
  PALETTE, columnsOf, requireColumn, requireOneOf, requireValue,
  createChart, unitOf, styleCategoryAxis, axisTitle, drawColorLegend, fadeIn, ink
} from "./shared.js";

/**
 * Data contract: array of objects, one row per cell.
 *   { [x]: any, [y]: any, [value]: number }
 *   x     = name of the column whose distinct values become the columns
 *   y     = name of the column whose distinct values become the rows
 *   value = name of the metric column that colors each cell
 * Cells with no row (or no numeric value) stay empty, so triangles like cohort tables work.
 * Rows that share a cell are combined with `aggregate`.
 */
export function heatmapChart(data, {
  value,                       // required: name of the metric column that colors the cells
  x = "x",                     // name of the column that makes the columns
  y = "y",                     // name of the column that makes the rows
  xOrder = null,               // optional array fixing the column order (others follow in data order)
  yOrder = null,               // optional array fixing the row order
  aggregate = "sum",           // "sum" | "mean", for rows that share a cell
  scale = "sequential",        // "sequential" | "diverging"
  domain = null,               // [min, max] for the color scale; defaults to the data extent
  midpoint = 0,                // diverging only: the value that gets the neutral color
  valueLabel = "",             // optional text after the number in the tooltip
  xLabel = "",                 // optional title for the x axis
  yLabel = "",                 // optional title above the row labels
  width = 900,
  height = null,               // null: derived from cellHeight and the number of rows
  cellHeight = 32,
  margin = null,               // partial override, e.g. {left: 120}; left is sized to the row labels
  padding = 0.08,              // space between cells, as a fraction of the cell
  radius = 3,                  // cell corner radius
  colors = PALETTE,            // sequential: shaded to colors[0]; diverging: colors[0] below the midpoint, colors[1] above
  showValues = true,           // value inside each cell (hidden for all cells if the widest doesn't fit)
  showLegend = true,           // color scale legend
  valueFormat = d3.format(",.2~f"),
  animate = true,
  duration = 400
} = {}) {
  const columns = columnsOf(data);
  requireValue("heatmapChart", columns, value);
  requireColumn("heatmapChart", columns, "x", x);
  requireColumn("heatmapChart", columns, "y", y);
  requireOneOf("heatmapChart", "aggregate", aggregate, ["sum", "mean"]);
  requireOneOf("heatmapChart", "scale", scale, ["sequential", "diverging"]);

  // ---- derive cells
  const toNum = (v) => (v == null || v === "" ? NaN : +v);
  const order = (listed, all) => (listed ? [...listed, ...all.filter((v) => !listed.includes(v))] : all);
  const xs0 = order(xOrder, Array.from(new Set(data.map((d) => d[x]))));
  const ys0 = order(yOrder, Array.from(new Set(data.map((d) => d[y]))));

  const combined = d3.rollup(data, (v) => {
    const nums = v.map((d) => toNum(d[value])).filter(Number.isFinite);
    return !nums.length ? NaN : aggregate === "mean" ? d3.mean(nums) : d3.sum(nums);
  }, (d) => d[x], (d) => d[y]);

  const cells = ys0.flatMap((yk, yi) => xs0.map((xk, xi) => ({xk, yk, xi, yi, v: combined.get(xk)?.get(yk) ?? NaN})))
    .filter((c) => Number.isFinite(c.v));
  if (!cells.length) throw new Error(`heatmapChart: column ${JSON.stringify(value)} has no numeric values`);

  // ---- color scale
  const [vLo, vHi] = d3.extent(cells, (c) => c.v);
  const diverging = scale === "diverging";
  const span = Math.max(Math.abs(vLo - midpoint), Math.abs(vHi - midpoint)) || 1;
  const dom = domain ?? (diverging ? [midpoint - span, midpoint + span] : [vLo, vHi]);
  const light = d3.interpolateRgb(colors[0], "#ffffff")(0.85);
  const neutral = "#f4f4f2";
  const lowColor = colors[0], highColor = colors[1] ?? colors[0];
  const color = diverging
    ? d3.scaleDiverging((t) => (t < 0.5
        ? d3.interpolateRgb(lowColor, neutral)(t * 2)
        : d3.interpolateRgb(neutral, highColor)(t * 2 - 1))).domain([dom[0], midpoint, dom[1]])
    : d3.scaleSequential(d3.interpolateRgb(light, colors[0])).domain(dom);

  // ---- geometry
  const longest = d3.max(ys0, (v) => String(v).length) ?? 0;
  const m = {
    top: showLegend ? 44 : 28, right: 16, bottom: 36,
    left: Math.max(48, Math.ceil(longest * 7 + 20)),
    ...margin
  };
  const W = width;
  const H = height ?? m.top + m.bottom + ys0.length * cellHeight;

  const xb = d3.scaleBand(xs0, [m.left, W - m.right]).paddingInner(padding).paddingOuter(0);
  const yb = d3.scaleBand(ys0, [m.top, H - m.bottom]).paddingInner(padding).paddingOuter(0);

  // thin out axis labels that would collide
  const xLabelWidth = (d3.max(xs0, (v) => String(v).length) ?? 0) * 7 + 8;
  const thin = (vals, need, scale1) => {
    const every = Math.max(1, Math.ceil(need / scale1.step()));
    return vals.filter((_, i) => i % every === 0);
  };

  const {root, svg, tip} = createChart(W, H);
  const unit = unitOf(valueLabel);

  // ---- axes (no domain lines; the cells are the chart)
  const xAxis = svg.append("g").attr("transform", `translate(0,${H - m.bottom})`)
    .call(d3.axisBottom(xb).tickValues(thin(xs0, xLabelWidth, xb)).tickSize(0).tickPadding(8));
  styleCategoryAxis(xAxis).select(".domain").remove();

  const yAxis = svg.append("g").attr("transform", `translate(${m.left},0)`)
    .call(d3.axisLeft(yb).tickValues(thin(ys0, 14, yb)).tickSize(0).tickPadding(8));
  styleCategoryAxis(yAxis).select(".domain").remove();

  axisTitle(svg, xLabel, {x: W - m.right, y: H - 4, anchor: "end"});
  axisTitle(svg, yLabel, {x: 4, y: m.top - 12});
  if (showLegend) drawColorLegend(svg, color, dom, valueFormat, {x: m.left});

  // ---- cells
  const wave = (c) => Math.min((c.xi + c.yi) * 18, 500);               // fade in as a diagonal wave
  const rects = svg.append("g").selectAll("rect").data(cells).join("rect")
    .attr("x", (c) => xb(c.xk)).attr("y", (c) => yb(c.yk))
    .attr("width", xb.bandwidth()).attr("height", yb.bandwidth())
    .attr("rx", radius)
    .attr("fill", (c) => color(c.v))
    .style("cursor", "default")
    .on("mousemove", (event, c) => {
      d3.select(event.currentTarget).attr("stroke", "currentColor").attr("stroke-opacity", 0.6).attr("stroke-width", 1.5);
      tip.show(event, `<b>${c.yk} · ${c.xk}</b><br>${valueFormat(c.v)}${unit}`);
    })
    .on("mouseleave", (event) => {
      d3.select(event.currentTarget).attr("stroke", null);
      tip.hide();
    });
  fadeIn(rects, animate, {delay: wave, duration});

  // ---- values inside cells: all of them or none, so a chart never shows a scattering of stray numbers
  const w = xb.bandwidth(), h = yb.bandwidth();
  const widest = d3.max(cells, (c) => valueFormat(c.v).length) * 7;
  if (showValues && widest <= w - 6 && h >= 14) {
    const texts = svg.append("g").selectAll("text").data(cells).join("text")
      .attr("x", (c) => xb(c.xk) + w / 2).attr("y", (c) => yb(c.yk) + h / 2)
      .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
      .attr("font-size", 12).attr("fill", (c) => ink(color(c.v)))
      .attr("pointer-events", "none")
      .text((c) => valueFormat(c.v));
    fadeIn(texts, animate, {delay: (c) => wave(c) + 150, duration});
  }

  return root.node();
}