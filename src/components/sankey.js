import * as d3 from "npm:d3";
import {sankey, sankeyLinkHorizontal, sankeyLeft, sankeyRight, sankeyCenter, sankeyJustify} from "npm:d3-sankey";
import {
  PALETTE, columnsOf, requireColumn, requireOneOf, requireValue,
  createChart, unitOf, fadeIn
} from "./shared.js";

const ALIGNS = {left: sankeyLeft, right: sankeyRight, center: sankeyCenter, justify: sankeyJustify};

/**
 * Data contract: array of objects, one row per flow. Two ways to describe the flows:
 *
 *   Links:  { [source]: string, [target]: string, [value]: number }
 *           one row per link between two nodes (rows with the same pair are summed)
 *   Steps:  { [steps[0]]: string, [steps[1]]: string, ..., [value]: number }
 *           one row per path; each row adds its value to every hop along its columns,
 *           and a missing value ends the path there (e.g. a user who dropped off)
 *
 *   value = name of the metric column that sizes the flows (non-positive rows are skipped)
 * Everything else (node totals, shares, the layout) is derived here. Flows must move in one
 * direction: a cycle throws an error.
 */
export function sankeyChart(data, {
  value,                       // required: name of the metric column that sizes the flows
  source = "source",           // links mode: name of the column holding each flow's origin
  target = "target",           // links mode: name of the column holding each flow's destination
  steps = null,                // steps mode: array of column names, left to right (overrides source/target)
  stepLabels = null,           // steps mode: header text for each column; defaults to the column names
  align = "justify",           // links mode: "justify" | "left" | "right" | "center" (steps mode uses strict columns)
  nodeWidth = 14,
  nodePadding = 14,            // vertical space between nodes in a column
  iterations = 6,              // layout relaxation passes
  colorBy = "node",            // "node" (one color per name) | "layer" (one color per column)
  linkColor = "gradient",      // "gradient" | "source" | "target" | "neutral"
  linkOpacity = 0.4,
  valueLabel = "",             // optional text after the number in the tooltip
  width = 900,
  height = 480,
  margin = null,               // partial override, e.g. {left: 160}; left and right are sized to the outer labels
  radius = 3,                  // node corner radius
  colors = PALETTE,            // repeats if more nodes (or layers)
  showLabels = true,           // node names (hidden on nodes too short to fit them)
  showValues = true,           // node totals under the names (hidden on short nodes)
  showStepLabels = true,       // column headers (steps mode)
  valueFormat = d3.format(","),
  pctFormat = d3.format(".1%"),
  animate = true,
  duration = 900
} = {}) {
  const columns = columnsOf(data);
  requireValue("sankeyChart", columns, value);
  if (steps != null) {
    if (!Array.isArray(steps) || steps.length < 2) {
      throw new Error(`sankeyChart: steps must be an array of at least two column names; got ${JSON.stringify(steps)}`);
    }
    for (const c of steps) requireColumn("sankeyChart", columns, "steps", c);
  } else {
    requireColumn("sankeyChart", columns, "source", source);
    requireColumn("sankeyChart", columns, "target", target);
  }
  requireOneOf("sankeyChart", "align", align, Object.keys(ALIGNS));
  requireOneOf("sankeyChart", "colorBy", colorBy, ["node", "layer"]);
  requireOneOf("sankeyChart", "linkColor", linkColor, ["gradient", "source", "target", "neutral"]);

  // ---- derive nodes and links from the rows
  const toNum = (v) => (v == null || v === "" ? NaN : +v);
  const present = (v) => v != null && v !== "";
  const nodeMap = new Map(), linkMap = new Map();
  const nodeId = (name, step) => {
    const id = steps ? `${step}\u0001${name}` : String(name);   // steps mode: the same name in two columns is two nodes
    if (!nodeMap.has(id)) nodeMap.set(id, {id, name: String(name), step});
    return id;
  };
  const addLink = (s, t, v) => {
    const k = `${s}\u0000${t}`;
    const l = linkMap.get(k);
    if (l) l.value += v; else linkMap.set(k, {source: s, target: t, value: v});
  };

  for (const d of data) {
    const v = toNum(d[value]);
    if (!(v > 0)) continue;
    if (steps) {
      for (let i = 0; i < steps.length - 1; i++) {
        const a = d[steps[i]], b = d[steps[i + 1]];
        if (!present(a) || !present(b)) break;                  // the path ends here
        addLink(nodeId(a, i), nodeId(b, i + 1), v);
      }
    } else {
      if (!present(d[source]) || !present(d[target])) continue;
      if (String(d[source]) === String(d[target])) {
        throw new Error(`sankeyChart: ${JSON.stringify(String(d[source]))} links to itself; a Sankey needs flows that move in one direction`);
      }
      addLink(nodeId(d[source], 0), nodeId(d[target], 0), v);
    }
  }
  if (!linkMap.size) throw new Error(`sankeyChart: column ${JSON.stringify(value)} has no positive flows`);

  const nodes = Array.from(nodeMap.values()), links = Array.from(linkMap.values());

  // ---- margins: room for the outer labels (first column on the left, last column on the right)
  const hasIn = new Set(links.map((l) => l.target)), hasOut = new Set(links.map((l) => l.source));
  const lastStep = d3.max(nodes, (n) => n.step);
  const firstNodes = nodes.filter((n) => !hasIn.has(n.id));
  const lastNodes = steps ? nodes.filter((n) => n.step === lastStep) : nodes.filter((n) => !hasOut.has(n.id));
  const labelRoom = (ns) => Math.min(240, Math.ceil((d3.max(ns, (n) => n.name.length) ?? 0) * 7) + 16);
  const m = {
    top: steps && showStepLabels ? 28 : 8,
    right: showLabels ? labelRoom(lastNodes) : 8,
    bottom: 8,
    left: showLabels ? labelRoom(firstNodes) : 8,
    ...margin
  };

  // ---- layout
  const W = width, H = height;
  const layout = sankey()
    .nodeId((d) => d.id).nodeWidth(nodeWidth).nodePadding(nodePadding).iterations(iterations)
    .nodeAlign(steps ? (n) => n.step : ALIGNS[align])
    .extent([[m.left, m.top], [W - m.right, H - m.bottom]]);

  let graph;
  try {
    graph = layout({nodes: nodes.map((d) => ({...d})), links: links.map((d) => ({...d}))});
  } catch (e) {
    throw /circular/i.test(e.message)
      ? new Error(`sankeyChart: the links contain a cycle; a Sankey needs flows that move in one direction`)
      : e;
  }
  const total = d3.sum(graph.nodes.filter((n) => !n.targetLinks.length), (n) => n.value) || 1;
  const lastLayer = d3.max(graph.nodes, (n) => n.layer);
  const inOf = (n) => d3.sum(n.targetLinks, (l) => l.value);
  const outOf = (n) => d3.sum(n.sourceLinks, (l) => l.value);

  // ---- color
  const colorKey = (n) => (colorBy === "layer" ? n.layer : n.name);
  const palette = d3.scaleOrdinal(Array.from(new Set(graph.nodes.map(colorKey))), colors);   // cycles automatically
  const nodeColor = (n) => palette(colorKey(n));

  const {root, svg, tip} = createChart(W, H);
  const unit = unitOf(valueLabel);

  // ---- links, revealed left to right through a clip
  const uid = Math.random().toString(36).slice(2);
  const clip = svg.append("clipPath").attr("id", `sk-clip-${uid}`).append("rect")
    .attr("x", 0).attr("y", 0).attr("height", H).attr("width", animate ? 0 : W);

  if (linkColor === "gradient") {
    const grads = svg.append("defs").selectAll("linearGradient").data(graph.links).join("linearGradient")
      .attr("id", (_, i) => `sk-${uid}-${i}`).attr("gradientUnits", "userSpaceOnUse")
      .attr("x1", (l) => l.source.x1).attr("x2", (l) => l.target.x0);
    grads.append("stop").attr("offset", "0%").attr("stop-color", (l) => nodeColor(l.source));
    grads.append("stop").attr("offset", "100%").attr("stop-color", (l) => nodeColor(l.target));
  }
  const strokeOf = (l, i) => linkColor === "gradient" ? `url(#sk-${uid}-${i})`
    : linkColor === "source" ? nodeColor(l.source)
    : linkColor === "target" ? nodeColor(l.target)
    : "currentColor";

  const linkTip = (l) =>
    `<b>${l.source.name} → ${l.target.name}</b><br>${valueFormat(l.value)}${unit}` +
    `<br>${pctFormat(l.value / l.source.value)} of ${l.source.name}` +
    `<br>${pctFormat(l.value / total)} of total`;
  const nodeTip = (n) => {
    const i = inOf(n), o = outOf(n);
    return `<b>${n.name}</b><br>${valueFormat(n.value)}${unit}<br>${pctFormat(n.value / total)} of total` +
      (i && o && o < i - 1e-9 ? `<br>${pctFormat(o / i)} continue` : "");
  };

  const linkSel = svg.append("g").attr("clip-path", `url(#sk-clip-${uid})`)
    .selectAll("path").data(graph.links).join("path")
    .attr("d", sankeyLinkHorizontal())
    .attr("fill", "none")
    .attr("stroke", strokeOf)
    .attr("stroke-opacity", linkOpacity)
    .attr("stroke-width", (l) => Math.max(1, l.width))
    .style("cursor", "default");

  const dim = (keep) => linkSel.attr("stroke-opacity", (l) => (keep(l) ? 0.75 : 0.12));
  const undim = () => linkSel.attr("stroke-opacity", linkOpacity);
  linkSel
    .on("mousemove", (event, l) => { dim((k) => k === l); tip.show(event, linkTip(l)); })
    .on("mouseleave", () => { undim(); tip.hide(); });

  if (animate) {
    clip.transition().duration(duration).ease(d3.easeCubicInOut).attr("width", W);
  }

  // ---- nodes
  const nodeSel = svg.append("g").selectAll("rect").data(graph.nodes).join("rect")
    .attr("x", (n) => n.x0).attr("y", (n) => n.y0)
    .attr("width", (n) => n.x1 - n.x0).attr("height", (n) => Math.max(1, n.y1 - n.y0))
    .attr("rx", radius)
    .attr("fill", nodeColor)
    .style("cursor", "default")
    .on("mousemove", (event, n) => { dim((l) => l.source === n || l.target === n); tip.show(event, nodeTip(n)); })
    .on("mouseleave", () => { undim(); tip.hide(); });
  fadeIn(nodeSel, animate, {delay: (n) => n.layer * (duration / (lastLayer + 1)) * 0.6});

  // ---- labels: name on line 1, total on line 2; first column outside left, the rest to the right of the node
  if (showLabels) {
    const labs = graph.nodes.map((n) => {
      const h = n.y1 - n.y0, onLeft = n.layer === 0 && lastLayer > 0;
      return {n, left: onLeft, name: h >= 10, val: showValues && h >= 26,
        x: onLeft ? n.x0 - 8 : n.x1 + 8, y: (n.y0 + n.y1) / 2};
    }).filter((l) => l.name);

    const text = svg.append("g").selectAll("text").data(labs).join("text")
      .attr("x", (l) => l.x).attr("y", (l) => l.y)
      .attr("text-anchor", (l) => (l.left ? "end" : "start"))
      .attr("fill", "currentColor").attr("pointer-events", "none")
      .attr("stroke", "var(--theme-background, #fff)").attr("stroke-width", 3).attr("paint-order", "stroke");
    text.append("tspan").attr("x", (l) => l.x).attr("dy", (l) => (l.val ? "-0.2em" : "0.35em"))
      .attr("font-weight", 600).text((l) => l.n.name);
    text.filter((l) => l.val).append("tspan").attr("x", (l) => l.x).attr("dy", "1.3em")
      .attr("fill-opacity", 0.75).text((l) => valueFormat(l.n.value));
    fadeIn(text, animate, {delay: duration * 0.7});
  }

  // ---- column headers (steps mode)
  if (steps && showStepLabels) {
    const names = stepLabels ?? steps;
    const heads = steps.map((_, i) => {
      const col = graph.nodes.filter((n) => n.step === i);
      return col.length ? {text: String(names[i] ?? steps[i]), x: d3.mean(col, (n) => (n.x0 + n.x1) / 2)} : null;
    }).filter(Boolean);
    const headSel = svg.append("g").selectAll("text").data(heads).join("text")
      .attr("x", (h) => h.x).attr("y", m.top - 12).attr("text-anchor", "middle")
      .attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px")
      .text((h) => h.text);
    fadeIn(headSel, animate, {delay: duration * 0.5});
  }

  return root.node();
}