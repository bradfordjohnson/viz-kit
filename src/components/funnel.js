import * as d3 from "npm:d3";
import {PALETTE, columnsOf, requireColumn, requireValue, createChart, fadeIn} from "./shared.js";

/**
 * Data contract: array of objects, ordered top -> bottom.
 *   { [stage]: string, [value]: number }
 *   stage = name of the dimension column (step names), default "stage"
 *   value = name of the metric column (users, sessions, revenue...)
 * Everything else (pct of top / pct of prev) is derived here.
 */
export function funnelChart(data, {
  stage = "stage",             // name of the dimension column that labels each step
  value,                       // required: name of the metric column that sizes the bars
  valueLabel = "",             // optional text after the number in the tooltip
  align = "center",            // "center" | "left"
  width = 900,
  barHeight = 56,
  gap = 44,                    // vertical space between bars (holds connector + % label)
  margin = null,               // partial override, e.g. {right: 110}
  colors = PALETTE,            // repeats if more stages
  bandColor = "#eeeeee",
  bandOpacity = 1,
  pctFormat = d3.format(".0%"),
  valueFormat = d3.format(","),
  animate = true,
  duration = 700
} = {}) {
  const columns = columnsOf(data);
  requireColumn("funnelChart", columns, "stage", stage);
  requireValue("funnelChart", columns, value);

  const m = {top: 16, right: 200, bottom: 16, left: 16, ...margin};
  const rows = data.map((d, i) => ({ i, name: d[stage], v: +d[value] }));
  const top = rows[0].v;
  rows.forEach((d, i) => {
    d.pctTop = d.v / top;
    d.pctPrev = i ? d.v / rows[i - 1].v : null;
  });

  const innerW = width - m.left - m.right;
  const step = barHeight + gap;
  const height = m.top + m.bottom + rows.length * barHeight + (rows.length - 1) * gap;

  const w = d3.scaleLinear([0, top], [0, innerW]);
  const color = d3.scaleOrdinal(rows.map((d) => d.name), colors); // cycles automatically
  const y = (i) => m.top + i * step;
  const x0 = (d) => m.left + (align === "left" ? 0 : (innerW - w(d.v)) / 2);

  const {root, svg, tip} = createChart(width, height);

  // shaded connectors between consecutive bars
  const bands = svg.append("g").selectAll("path").data(rows.slice(0, -1)).join("path")
    .attr("d", (d) => {
      const n = rows[d.i + 1];
      const yb = y(d.i) + barHeight, yt = y(n.i);
      return `M${x0(d)},${yb} L${x0(d) + w(d.v)},${yb} L${x0(n) + w(n.v)},${yt} L${x0(n)},${yt} Z`;
    })
    .attr("fill", bandColor);

  // bars
  const bars = svg.append("g").selectAll("rect").data(rows).join("rect")
    .attr("x", (d) => x0(d) + (animate ? w(d.v) / 2 : 0))
    .attr("y", (d) => y(d.i))
    .attr("width", (d) => (animate ? 0 : w(d.v)))
    .attr("height", barHeight)
    .attr("rx", 4)
    .attr("fill", (d) => color(d.name))
    .style("cursor", "default")
    .on("mousemove", (event, d) => tip.show(event,
      `<b>${d.name}</b><br>${valueFormat(d.v)}${valueLabel ? " " + valueLabel : ""}` +
      (d.pctPrev == null ? "" : `<br>${pctFormat(d.pctPrev)} of previous`)))
    .on("mouseleave", tip.hide);

  // labels: name on line 1, value on line 2, anchored to bar's right edge
  const labels = svg.append("g").selectAll("text").data(rows).join("text")
    .attr("x", (d) => x0(d) + w(d.v) + 12)
    .attr("y", (d) => y(d.i) + barHeight / 2)
    .attr("fill", "currentColor");
  labels.append("tspan").attr("x", (d) => x0(d) + w(d.v) + 12).attr("dy", "-0.2em")
    .attr("font-weight", 600).text((d) => d.name);
  labels.append("tspan").attr("x", (d) => x0(d) + w(d.v) + 12).attr("dy", "1.3em")
    .attr("fill-opacity", 0.75).text((d) => valueFormat(d.v));

  // step-to-step % (no box), in the gap. Centered on each bar when centered;
  // when left-aligned, all pinned to the same x so they form a column.
  const pcts = svg.append("g").selectAll("text").data(rows.slice(1)).join("text")
    .attr("x", (d) => align === "left" ? m.left : x0(d) + w(d.v) / 2)
    .attr("y", (d) => y(d.i) - gap / 2)
    .attr("text-anchor", align === "left" ? "start" : "middle")
    .attr("dominant-baseline", "middle")
    .attr("font-size", 12).attr("font-weight", 600).attr("fill", "currentColor")
    .text((d) => `↓ ${pctFormat(d.pctPrev)}`);

  if (animate) {
    bars.transition().duration(duration).delay((d) => d.i * 150).ease(d3.easeCubicOut)
      .attr("x", (d) => x0(d)).attr("width", (d) => w(d.v));
  }
  fadeIn(bands, animate, {delay: (d) => d.i * 150 + 250, duration, to: bandOpacity});
  fadeIn(labels, animate, {delay: (d) => d.i * 150 + 300});
  fadeIn(pcts, animate, {delay: (d) => d.i * 150 + 300});

  return root.node();
}