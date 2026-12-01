import * as d3 from "npm:d3";
import {
  PALETTE, columnsOf, requireColumn, requireOneOf, requireValue,
  createChart, unitOf, truncate, ink, fadeIn
} from "./shared.js";

const TILES = {
  squarify: d3.treemapSquarify,
  binary: d3.treemapBinary,
  slice: d3.treemapSlice,
  dice: d3.treemapDice,
  sliceDice: d3.treemapSliceDice
};

/**
 * Data contract: flat array of objects, one row per tile.
 *   { [name]: string, [value]: number, [group]?: string }
 *   name  = name of the column that labels each tile
 *   value = name of the metric column that sizes the tiles (non-negative)
 *   group = optional column name, or array of names (outermost first), that nests tiles into labeled groups
 * Everything else (group totals, shares of total, the layout) is derived here.
 */
export function treemapChart(data, {
  name = "name",               // name of the column that labels each tile
  value,                       // required: name of the metric column that sizes the tiles
  group = null,                // optional: column name or array of names, outermost first
  colorBy = null,              // "group" | "name" | "value"; null picks "group" if grouped, else "value"
  tile = "squarify",           // "squarify" | "binary" | "slice" | "dice" | "sliceDice"
  sort = "desc",               // "desc" | "asc" | null (data order), applied within each group
  valueLabel = "",             // optional text after the number in the tooltip
  width = 900,
  height = 520,
  margin = null,               // partial override, e.g. {left: 16}
  gap = 2,                     // space between tiles in px
  radius = 4,                  // tile corner radius
  headerHeight = 24,           // height of the label strip above each group
  showGroupLabels = true,
  showLabels = true,           // tile names (hidden on tiles too small to fit them)
  showValues = true,           // value under each tile name (hidden if it doesn't fit)
  colors = PALETTE,            // repeats if more groups
  valueFormat = d3.format(","),
  pctFormat = d3.format(".1%"),
  animate = true,
  duration = 700
} = {}) {
  const columns = columnsOf(data);
  const keys = group == null ? [] : [].concat(group);
  requireColumn("treemapChart", columns, "name", name);
  requireValue("treemapChart", columns, value);
  for (const k of keys) requireColumn("treemapChart", columns, "group", k);
  requireOneOf("treemapChart", "tile", tile, Object.keys(TILES));
  requireOneOf("treemapChart", "sort", sort, [null, "asc", "desc"]);
  requireOneOf("treemapChart", "colorBy", colorBy, [null, "group", "name", "value"]);
  if (colorBy === "group" && !keys.length) {
    throw new Error(`treemapChart: colorBy "group" needs a group column`);
  }
  const negative = data.find((d) => +d[value] < 0);
  if (negative) {
    throw new Error(`treemapChart: values must be non-negative; got ${negative[value]} for ${JSON.stringify(negative[name])}`);
  }
  const by = colorBy ?? (keys.length ? "group" : "value");

  // ---- derive the hierarchy: group columns become nested nodes, rows become leaves
  const nest = (rows, ks) => ks.length
    ? Array.from(d3.group(rows, (d) => d[ks[0]]), ([key, rs]) => ({name: key, children: nest(rs, ks.slice(1))}))
    : rows.map((d) => ({name: d[name], value: +d[value] || 0}));

  const tree = d3.hierarchy({name: "", children: nest(data, keys)}).sum((d) => d.value ?? 0);
  if (!tree.value) throw new Error(`treemapChart: column ${JSON.stringify(value)} has no positive values`);
  if (sort) tree.sort((a, b) => (sort === "asc" ? a.value - b.value : b.value - a.value));

  // ---- geometry
  const m = {top: 8, right: 8, bottom: 8, left: 8, ...margin};
  const W = width, H = height;
  const innerW = W - m.left - m.right, innerH = H - m.top - m.bottom;

  const inset = (d) => (d.depth === 0 ? 0 : gap);
  d3.treemap().tile(TILES[tile]).size([innerW, innerH])
    .paddingInner(gap)
    .paddingTop((d) => (d.depth === 0 ? 0 : d.children && showGroupLabels ? headerHeight : gap))
    .paddingRight(inset).paddingBottom(inset).paddingLeft(inset)(tree);

  const leaves = tree.leaves().filter((d) => d.value > 0 && d.x1 > d.x0 && d.y1 > d.y0);
  const panels = tree.descendants().filter((d) => d.depth > 0 && d.children);
  const order = new Map(leaves.map((d, i) => [d, i]));
  const stagger = (d) => Math.min(order.get(d) * 30, 450);

  // ---- color: by top-level group, by tile name, or shaded by value
  const topOf = (d) => d.ancestors().reverse()[1];
  const catOf = (d) => (by === "group" ? topOf(d).data.name : d.data.name);
  const domainNames = by === "group"
    ? Array.from(new Set(tree.children.map((c) => c.data.name)))
    : Array.from(new Set(leaves.map((d) => d.data.name)));
  const ordinal = d3.scaleOrdinal(domainNames, colors);                  // cycles automatically
  const light = d3.interpolateRgb(colors[0], "#ffffff")(0.8);
  const seq = d3.scaleSequential(d3.interpolateRgb(light, colors[0])).domain(d3.extent(leaves, (d) => d.value));
  const fillOf = (d) => (by === "value" ? seq(d.value) : ordinal(catOf(d)));

  const {root, svg, tip} = createChart(W, H);
  const g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);

  const unit = unitOf(valueLabel);
  const tipHtml = (d) => {
    const path = d.ancestors().reverse().slice(1, -1).map((a) => a.data.name).join(" › ");
    const p = d.parent;
    return `<b>${d.data.name}</b>` + (path ? `<br>${path}` : "") +
      `<br>${valueFormat(d.value)}${unit}` +
      `<br>${pctFormat(d.value / tree.value)} of total` +
      (p && p !== tree ? `<br>${pctFormat(d.value / p.value)} of ${p.data.name}` : "");
  };

  // ---- group panels (a faint background behind each group's header and tiles)
  const panelSel = g.append("g").selectAll("rect").data(panels).join("rect")
    .attr("x", (d) => d.x0).attr("y", (d) => d.y0)
    .attr("width", (d) => d.x1 - d.x0).attr("height", (d) => d.y1 - d.y0)
    .attr("rx", radius + 2)
    .attr("fill", "currentColor").attr("fill-opacity", 0.05);
  fadeIn(panelSel, animate);

  // ---- tiles
  const cells = g.append("g").selectAll("rect").data(leaves).join("rect")
    .attr("x", (d) => (animate ? (d.x0 + d.x1) / 2 : d.x0))
    .attr("y", (d) => (animate ? (d.y0 + d.y1) / 2 : d.y0))
    .attr("width", (d) => (animate ? 0 : d.x1 - d.x0))
    .attr("height", (d) => (animate ? 0 : d.y1 - d.y0))
    .attr("rx", radius)
    .attr("fill", fillOf)
    .style("cursor", "default")
    .on("mousemove", (event, d) => {
      d3.select(event.currentTarget).attr("stroke", "currentColor").attr("stroke-opacity", 0.6).attr("stroke-width", 1.5);
      tip.show(event, tipHtml(d));
    })
    .on("mouseleave", (event) => {
      d3.select(event.currentTarget).attr("stroke", null);
      tip.hide();
    });

  if (animate) {
    cells.transition().duration(duration).delay(stagger).ease(d3.easeCubicOut)
      .attr("x", (d) => d.x0).attr("y", (d) => d.y0)
      .attr("width", (d) => d.x1 - d.x0).attr("height", (d) => d.y1 - d.y0);
  }

  // ---- tile labels: name on line 1, value on line 2, only where they fit
  if (showLabels) {
    const labs = [];
    for (const d of leaves) {
      const w = d.x1 - d.x0, h = d.y1 - d.y0;
      const fs = w >= 160 && h >= 90 ? 14 : 12, cw = fs * 0.6, pad = 8;
      const maxChars = Math.floor((w - pad * 2) / cw);
      if (maxChars < 4 || h < fs + pad * 2) continue;
      const vt = valueFormat(d.value);
      const showV = showValues && h >= fs * 2 + pad * 2 + 2 && vt.length * cw <= w - pad * 2;
      labs.push({
        d, fs, vt: showV ? vt : null,
        text: truncate(String(d.data.name), maxChars),
        fill: ink(fillOf(d)), x: d.x0 + pad, y: d.y0 + pad + fs * 0.85
      });
    }

    const tileLabels = g.append("g").selectAll("text").data(labs).join("text")
      .attr("x", (l) => l.x).attr("y", (l) => l.y)
      .attr("font-size", (l) => l.fs).attr("fill", (l) => l.fill)
      .attr("pointer-events", "none");
    tileLabels.append("tspan").attr("x", (l) => l.x).attr("font-weight", 600).text((l) => l.text);
    tileLabels.filter((l) => l.vt).append("tspan")
      .attr("x", (l) => l.x).attr("dy", "1.35em").attr("fill-opacity", 0.85).text((l) => l.vt);
    fadeIn(tileLabels, animate, {delay: (l) => stagger(l.d) + duration * 0.6, duration: 350});
  }

  // ---- group labels: name, then the group total in a dimmer weight
  if (showGroupLabels) {
    const heads = [];
    for (const d of panels) {
      const w = d.x1 - d.x0, cw = 7.2;
      const maxChars = Math.floor((w - 16) / cw);
      if (maxChars < 4) continue;
      const s = String(d.data.name);
      const vt = valueFormat(d.value);
      heads.push({
        text: truncate(s, maxChars),
        vt: s.length <= maxChars && (s.length + vt.length + 2) * cw <= w - 16 ? vt : null,
        x: d.x0 + 8, y: d.y0 + headerHeight / 2
      });
    }

    const headSel = g.append("g").selectAll("text").data(heads).join("text")
      .attr("x", (h) => h.x).attr("y", (h) => h.y)
      .attr("dominant-baseline", "middle").attr("font-size", 12)
      .attr("fill", "currentColor").attr("pointer-events", "none");
    headSel.append("tspan").attr("font-weight", 600).text((h) => h.text);
    headSel.filter((h) => h.vt).append("tspan").attr("dx", 8).attr("fill-opacity", 0.6).text((h) => h.vt);
    fadeIn(headSel, animate);
  }

  return root.node();
}