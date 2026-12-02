import * as d3 from "npm:d3";

/** Default palette for every chart; repeats when there are more groups than colors. */
export const PALETTE = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2"];

// ---------------------------------------------------------------------------
// Validation. Error messages follow one shape across every chart:
//   <fn>: <option> column "x" not found; columns are a, b, c
// ---------------------------------------------------------------------------

export const columnsOf = (data) => Object.keys(data[0] ?? {});

/** A required column-name option; `value` for most charts, `x` and `y` for the scatter. */
export function requireValue(fn, columns, value, option = "value") {
  if (!value || !columns.includes(value)) {
    throw new Error(`${fn}: pass { ${option}: "<column>" }; got ${JSON.stringify(value)}, columns are ${columns.join(", ")}`);
  }
}

/** A column-name option (stage, category, x, series, group, name...). Call it only when the option is set. */
export function requireColumn(fn, columns, option, column) {
  if (!column || !columns.includes(column)) {
    throw new Error(`${fn}: ${option} column ${JSON.stringify(column)} not found; columns are ${columns.join(", ")}`);
  }
}

/** An enum option, e.g. requireOneOf("barChart", "mode", mode, ["stacked", "grouped", "percent"]). null is allowed. */
export function requireOneOf(fn, option, value, allowed) {
  if (!allowed.includes(value)) {
    const list = allowed.map((v) => JSON.stringify(v));
    const text = list.length > 1 ? `${list.slice(0, -1).join(", ")} or ${list[list.length - 1]}` : list[0];
    throw new Error(`${fn}: ${option} must be ${text}; got ${JSON.stringify(value)}`);
  }
}

/** Reads a column as numbers or dates: all-number columns stay numeric, anything else is parsed as dates. */
export function parseAxis(fn, option, data, column) {
  const numeric = data.every((d) => typeof d[column] === "number");
  const toX = (v) => (numeric || v instanceof Date ? v : new Date(v));
  const bad = data.find((d) => !Number.isFinite(+toX(d[column])));
  if (bad) {
    throw new Error(`${fn}: ${option} column ${JSON.stringify(column)} has a value that is not a date or number: ${JSON.stringify(bad[column])}`);
  }
  return {isTime: !numeric, toX};
}

// ---------------------------------------------------------------------------
// Chart shell: wrapper div, responsive svg, and tooltip
// ---------------------------------------------------------------------------

/** Text after a number in tooltips, e.g. " users". */
export const unitOf = (valueLabel) => (valueLabel ? " " + valueLabel : "");

/** Returns { root, svg, tip }. Return root.node() from the chart function. */
export function createChart(width, height) {
  const root = d3.create("div").style("position", "relative").style("max-width", `${width}px`);
  const svg = root.append("svg")
    .attr("viewBox", [0, 0, width, height])
    .attr("width", "100%")
    .style("font", "13px system-ui, sans-serif")
    .style("overflow", "visible");
  return {root, svg, tip: createTooltip(root)};
}

/** Tooltip anchored to the pointer; flips to the left of the pointer near the right edge. */
export function createTooltip(root) {
  const tip = root.append("div")
    .style("position", "absolute").style("pointer-events", "none").style("opacity", 0)
    .style("background", "var(--theme-background, #fff)").style("color", "var(--theme-foreground, #111)")
    .style("border", "1px solid #cbd5e1").style("border-radius", "6px")
    .style("padding", "6px 10px").style("font-size", "12px")
    .style("box-shadow", "0 2px 8px rgba(0,0,0,.15)").style("z-index", 10);

  return {
    show(event, html) {
      const [mx, my] = d3.pointer(event, root.node());
      tip.html(html).style("opacity", 1);
      const tw = tip.node().offsetWidth;
      const left = mx + 14 + tw > root.node().clientWidth ? mx - 14 - tw : mx + 14;
      tip.style("left", `${left}px`).style("top", `${my + 14}px`);
    },
    hide() {
      tip.style("opacity", 0);
    }
  };
}

// ---------------------------------------------------------------------------
// Axes
// ---------------------------------------------------------------------------

/** Plain axis: dimmed text, faint line and ticks. */
export function styleAxis(axis) {
  axis.selectAll("text").attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px");
  axis.selectAll("line, path").attr("stroke", "currentColor").attr("stroke-opacity", 0.3);
  return axis;
}

/** Value axis drawn with gridlines (tickSize negative): no domain line, gridlines at gridOpacity. */
export function styleGridAxis(axis, gridOpacity) {
  axis.select(".domain").remove();
  axis.selectAll("text").attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px");
  axis.selectAll(".tick line").attr("stroke", "currentColor").attr("stroke-opacity", gridOpacity);
  return axis;
}

/** Category axis on a band scale: full-strength labels, faint baseline. */
export function styleCategoryAxis(axis) {
  axis.selectAll("text").attr("fill", "currentColor").style("font-size", "12px");
  axis.select(".domain").attr("stroke", "currentColor").attr("stroke-opacity", 0.3);
  return axis;
}

/** Small dimmed axis title. Does nothing when text is empty. */
export function axisTitle(svg, text, {x, y, anchor = "start"}) {
  if (!text) return;
  svg.append("text")
    .attr("x", x).attr("y", y).attr("text-anchor", anchor)
    .attr("fill", "currentColor").attr("fill-opacity", 0.75)
    .style("font-size", "12px").text(text);
}

// ---------------------------------------------------------------------------
// Legend, labels, color, animation
// ---------------------------------------------------------------------------

/** Row legend. shape: "box" (bars, areas), "line" (line charts) or "dot" (scatter). Text width is approximated. */
export function drawLegend(svg, names, color, {x, y = 12, shape = "box"} = {}) {
  const g = svg.append("g").attr("transform", `translate(${x},${y})`);
  const sw = shape === "line" ? 14 : 10;
  let lx = 0;
  names.forEach((n) => {
    const item = g.append("g").attr("transform", `translate(${lx},0)`);
    if (shape === "line") {
      item.append("rect").attr("y", -1.5).attr("width", 14).attr("height", 3).attr("rx", 1.5).attr("fill", color(n));
    } else if (shape === "dot") {
      item.append("circle").attr("cx", 5).attr("r", 5).attr("fill", color(n));
    } else {
      item.append("rect").attr("y", -5).attr("width", 10).attr("height", 10).attr("rx", 2).attr("fill", color(n));
    }
    item.append("text").attr("x", sw + 6).attr("dy", "0.35em")
      .attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px").text(n);
    lx += sw + 6 + String(n).length * 6.6 + 18;
  });
  return g;
}

/** Inline color-scale legend: min label, gradient bar, max label. `color` maps a value in [lo, hi] to a color. */
export function drawColorLegend(svg, color, [lo, hi], format, {x, y = 12, width = 120} = {}) {
  const id = `cl-${Math.random().toString(36).slice(2)}`;
  const n = 21;
  svg.append("defs").append("linearGradient").attr("id", id)
    .selectAll("stop").data(d3.range(n)).join("stop")
    .attr("offset", (i) => i / (n - 1))
    .attr("stop-color", (i) => color(lo + ((hi - lo) * i) / (n - 1)));

  const g = svg.append("g").attr("transform", `translate(${x},${y})`);
  const minText = format(lo), maxText = format(hi);
  const bx = minText.length * 6.6 + 8;
  const label = (t, lx) => g.append("text").attr("x", lx).attr("dy", "0.35em")
    .attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px").text(t);
  label(minText, 0);
  g.append("rect").attr("x", bx).attr("y", -4).attr("width", width).attr("height", 8).attr("rx", 4).attr("fill", `url(#${id})`);
  label(maxText, bx + width + 8);
  return g;
}

/**
 * Nudges label positions apart so they don't overlap. Items need a numeric `y`;
 * each gets a `ly` (label y) at least `gap` below the previous one, kept within [lo, hi].
 */
export function spreadLabels(items, {gap = 30, lo = -Infinity, hi = Infinity} = {}) {
  items.sort((a, b) => a.y - b.y);
  items.forEach((d, i) => {
    d.ly = Math.max(d.y, lo);
    if (i && d.ly - items[i - 1].ly < gap) d.ly = items[i - 1].ly + gap;
  });
  for (let i = items.length - 1; i >= 0; i--) {
    const limit = i === items.length - 1 ? hi : items[i + 1].ly - gap;
    items[i].ly = Math.min(items[i].ly, limit);
  }
  return items;
}

/** Shortens text to at most maxChars characters, ending in an ellipsis. */
export const truncate = (text, maxChars) => (text.length > maxChars ? text.slice(0, maxChars - 1) + "…" : text);

/** Readable text color (dark or light) for a given fill. */
export const ink = (fill) => (d3.lab(fill).l > 62 ? "#111" : "#fff");

/**
 * Fade a selection in. With animate off it is left fully visible (or set to `to` when that is not 1).
 * delay may be a number or a (d, i) function.
 */
export function fadeIn(sel, animate, {delay = 0, duration = 400, to = 1} = {}) {
  if (animate) {
    sel.attr("opacity", 0).transition().duration(duration).delay(delay).attr("opacity", to);
  } else if (to !== 1) {
    sel.attr("opacity", to);
  }
  return sel;
}