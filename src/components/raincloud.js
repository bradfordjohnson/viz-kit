import * as d3 from "npm:d3";

/**
 * Data contract: array of objects, one row per observation.
 *   { [group]: string, [value]: number }
 *   group = name of the dimension column (one cloud per distinct value); optional, omit for a single cloud
 *   value = name of the metric column that is plotted on the value axis
 * Everything else (density, quartiles, whiskers, n, mean) is derived here.
 */
export function raincloudChart(data, {
  value,                       // required: name of the metric column
  group = null,                // optional: name of the dimension column, one cloud per distinct value
  orient = "horizontal",       // "horizontal" | "vertical"
  valueLabel = "",             // optional text after the number in the tooltip
  axisLabel = "",              // optional title for the value axis
  width = 900,                 // horizontal: chart width (length of the value axis)
  height = 480,                // vertical: chart height (length of the value axis)
  cloudHeight = 90,            // max thickness of each density cloud (perpendicular to the value axis)
  boxHeight = 14,              // thickness of the box between cloud and rain
  rainHeight = 44,             // thickness of the jittered point strip
  sectionGap = 8,              // space between cloud, box and rain
  gap = 36,                    // space between groups
  margin = null,               // partial override, e.g. {left: 200}; defaults depend on orient
  domain = null,               // [min, max]; defaults to the nice()'d extent of all values
  bandwidth = null,            // number, or null for Silverman's rule per group
  densityScale = "shared",     // "shared" (comparable areas) | "group" (each cloud fills its thickness)
  colors = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2"], // repeats if more groups
  cloudOpacity = 0.55,
  pointRadius = 3,
  pointOpacity = 0.6,
  seed = 42,                   // makes the jitter reproducible
  showCloud = true,
  showBox = true,
  showRain = true,
  valueFormat = d3.format(",.1~f"),
  animate = true,
  duration = 700
} = {}) {
  const columns = Object.keys(data[0] ?? {});
  if (!value || !columns.includes(value)) {
    throw new Error(`raincloudChart: pass { value: "<column>" }; got ${JSON.stringify(value)}, columns are ${columns.join(", ")}`);
  }
  if (group && !columns.includes(group)) {
    throw new Error(`raincloudChart: group column ${JSON.stringify(group)} not found; columns are ${columns.join(", ")}`);
  }
  if (!["horizontal", "vertical"].includes(orient)) {
    throw new Error(`raincloudChart: orient must be "horizontal" or "vertical"; got ${JSON.stringify(orient)}`);
  }
  const vertical = orient === "vertical";
  const m = {
    ...(vertical
      ? {top: 28, right: 24, bottom: 56, left: 56}
      : {top: 16, right: 24, bottom: 44, left: 140}),
    ...margin
  };

  // ---- derive per-group stats and density
  const names = group ? Array.from(new Set(data.map((d) => d[group]))) : [""];
  const kernel = (u) => Math.exp(-0.5 * u * u) / Math.sqrt(2 * Math.PI);
  const silverman = (vals) => {
    const sd = d3.deviation(vals) ?? 0;
    const iqr = d3.quantile(vals, 0.75) - d3.quantile(vals, 0.25);
    const spread = Math.min(sd, iqr / 1.34) || sd || 1;
    return 1.06 * spread * Math.pow(vals.length, -0.2);
  };

  const rows = names.map((name, i) => {
    const vals = data
      .filter((d) => (group ? d[group] === name : true))
      .map((d) => +d[value])
      .filter(Number.isFinite)
      .sort(d3.ascending);
    const q1 = d3.quantile(vals, 0.25), med = d3.quantile(vals, 0.5), q3 = d3.quantile(vals, 0.75);
    const iqr = q3 - q1;
    return {
      i, name, vals, n: vals.length, q1, med, q3,
      mean: d3.mean(vals),
      lo: d3.min(vals.filter((v) => v >= q1 - 1.5 * iqr)),
      hi: d3.max(vals.filter((v) => v <= q3 + 1.5 * iqr)),
      h: bandwidth ?? silverman(vals)
    };
  });

  const [dMin, dMax] = domain ?? d3.scaleLinear().domain(d3.extent(rows.flatMap((r) => r.vals))).nice().domain();
  const xs = d3.range(121).map((k) => dMin + ((dMax - dMin) * k) / 120);
  rows.forEach((r) => {
    r.dens = xs.map((x) => d3.mean(r.vals, (v) => kernel((x - v) / r.h)) / r.h);
    r.maxDens = d3.max(r.dens);
  });
  const sharedMax = d3.max(rows, (r) => r.maxDens);

  // ---- geometry
  // "cross" = the axis perpendicular to the value axis (y when horizontal, x when vertical)
  const thick = cloudHeight + sectionGap * 2 + boxHeight + rainHeight;
  const step = thick + gap;
  const span = rows.length * thick + (rows.length - 1) * gap;
  const W = vertical ? m.left + m.right + span : width;
  const H = vertical ? height : m.top + m.bottom + span;

  const vs = vertical
    ? d3.scaleLinear([dMin, dMax], [H - m.bottom, m.top])      // larger values at the top
    : d3.scaleLinear([dMin, dMax], [m.left, W - m.right]);
  const color = d3.scaleOrdinal(rows.map((d) => d.name), colors); // cycles automatically

  const start = (r) => (vertical ? m.left : m.top) + r.i * step;
  const baseC = (r) => start(r) + cloudHeight;                  // cloud baseline
  const boxC = (r) => baseC(r) + sectionGap;                    // start of box
  const rainC = (r) => boxC(r) + boxHeight + sectionGap;        // start of rain strip
  const X = (val, c) => (vertical ? c : vs(val));               // (value, cross) -> screen x
  const Y = (val, c) => (vertical ? vs(val) : c);               // (value, cross) -> screen y
  const dScale = (r) => d3.scaleLinear([0, densityScale === "shared" ? sharedMax : r.maxDens], [0, cloudHeight]);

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
  const showTip = (event, html) => {
    const [mx, my] = d3.pointer(event, root.node());
    tip.style("opacity", 1).style("left", `${mx + 14}px`).style("top", `${my + 14}px`).html(html);
  };
  const hideTip = () => tip.style("opacity", 0);
  const statsHtml = (r) =>
    `${r.name ? `<b>${r.name}</b><br>` : ""}n = ${d3.format(",")(r.n)}` +
    `<br>median ${valueFormat(r.med)}${unit}` +
    `<br>mean ${valueFormat(r.mean)}${unit}` +
    `<br>IQR ${valueFormat(r.q1)} – ${valueFormat(r.q3)}`;

  // ---- value axis
  const axis = svg.append("g");
  if (vertical) {
    axis.attr("transform", `translate(${m.left - 8},0)`)
      .call(d3.axisLeft(vs).ticks(Math.max(2, Math.floor((H - m.top - m.bottom) / 50))).tickFormat(valueFormat).tickSizeOuter(0));
  } else {
    axis.attr("transform", `translate(0,${H - m.bottom + 8})`)
      .call(d3.axisBottom(vs).ticks(Math.max(2, Math.floor((W - m.left - m.right) / 90))).tickFormat(valueFormat).tickSizeOuter(0));
  }
  axis.selectAll("text").attr("fill", "currentColor").attr("fill-opacity", 0.75).style("font-size", "12px");
  axis.selectAll("line, path").attr("stroke", "currentColor").attr("stroke-opacity", 0.3);
  if (axisLabel) {
    svg.append("text")
      .attr("x", vertical ? 4 : W - m.right).attr("y", vertical ? m.top - 12 : H - 4)
      .attr("text-anchor", vertical ? "start" : "end")
      .attr("fill", "currentColor").attr("fill-opacity", 0.75)
      .style("font-size", "12px").text(axisLabel);
  }

  // ---- group labels: name on line 1, n on line 2
  //      horizontal: left of each cloud; vertical: centered under each column
  if (group) {
    const lx = (r) => (vertical ? start(r) + thick / 2 : m.left - 12);
    const labels = svg.append("g").selectAll("text").data(rows).join("text")
      .attr("x", lx)
      .attr("y", (r) => (vertical ? H - m.bottom + 22 : baseC(r) - 4))
      .attr("text-anchor", vertical ? "middle" : "end")
      .attr("fill", "currentColor")
      .attr("opacity", animate ? 0 : 1);
    labels.append("tspan").attr("x", lx).attr("dy", vertical ? "0" : "-0.2em")
      .attr("font-weight", 600).text((r) => r.name);
    labels.append("tspan").attr("x", lx).attr("dy", "1.3em")
      .attr("fill-opacity", 0.75).text((r) => `n = ${d3.format(",")(r.n)}`);
    if (animate) labels.transition().duration(400).delay((r) => r.i * 150 + 300).attr("opacity", 1);
  }

  // ---- cloud (half violin)
  if (showCloud) {
    const areaAt = (r, t) => {
      const s = dScale(r), b = baseC(r);
      const a = d3.area().curve(d3.curveBasis);
      return (vertical
        ? a.y((_, k) => vs(xs[k])).x0(b).x1((v) => b - s(v) * t)
        : a.x((_, k) => vs(xs[k])).y0(b).y1((v) => b - s(v) * t))(r.dens);
    };

    const clouds = svg.append("g").selectAll("path").data(rows).join("path")
      .attr("d", (r) => areaAt(r, animate ? 0 : 1))
      .attr("fill", (r) => color(r.name))
      .attr("fill-opacity", cloudOpacity)
      .attr("stroke", (r) => color(r.name))
      .attr("stroke-width", 1.25)
      .style("cursor", "default")
      .on("mousemove", (event, r) => showTip(event, statsHtml(r)))
      .on("mouseleave", hideTip);

    if (animate) {
      clouds.transition().duration(duration).delay((r) => r.i * 150).ease(d3.easeCubicOut)
        .attrTween("d", (r) => (t) => areaAt(r, t));
    }
  }

  // ---- box (whiskers, IQR box, median)
  if (showBox) {
    const mid = (r) => boxC(r) + boxHeight / 2;
    const iqrExtent = (r) => {                   // [start, length] of the IQR box along the value axis
      const a = vs(r.q1), b = vs(r.q3);
      return [Math.min(a, b), Math.max(1, Math.abs(b - a))];
    };

    const boxes = svg.append("g").selectAll("g").data(rows).join("g")
      .attr("opacity", animate ? 0 : 1)
      .style("cursor", "default")
      .on("mousemove", (event, r) => showTip(event, statsHtml(r)))
      .on("mouseleave", hideTip);

    boxes.append("line")
      .attr("x1", (r) => X(r.lo, mid(r))).attr("x2", (r) => X(r.hi, mid(r)))
      .attr("y1", (r) => Y(r.lo, mid(r))).attr("y2", (r) => Y(r.hi, mid(r)))
      .attr("stroke", "currentColor").attr("stroke-opacity", 0.6);
    boxes.append("rect")
      .attr(vertical ? "y" : "x", (r) => iqrExtent(r)[0])
      .attr(vertical ? "height" : "width", (r) => iqrExtent(r)[1])
      .attr(vertical ? "x" : "y", (r) => boxC(r))
      .attr(vertical ? "width" : "height", boxHeight)
      .attr("rx", 4)
      .attr("fill", (r) => color(r.name)).attr("fill-opacity", 0.85);
    boxes.append("line")
      .attr("x1", (r) => X(r.med, boxC(r))).attr("x2", (r) => X(r.med, boxC(r) + boxHeight))
      .attr("y1", (r) => Y(r.med, boxC(r))).attr("y2", (r) => Y(r.med, boxC(r) + boxHeight))
      .attr("stroke", "var(--theme-background, #fff)").attr("stroke-width", 2);

    if (animate) boxes.transition().duration(400).delay((r) => r.i * 150 + 300).attr("opacity", 1);
  }

  // ---- rain (jittered points)
  if (showRain) {
    const rng = d3.randomUniform.source(d3.randomLcg(seed))(0, 1);
    const pts = rows.flatMap((r) => r.vals.map((v) => ({
      r, v,
      c: rainC(r) + pointRadius + rng() * Math.max(0, rainHeight - pointRadius * 2)
    })));

    const rain = svg.append("g").selectAll("circle").data(pts).join("circle")
      .attr("cx", (d) => X(d.v, d.c)).attr("cy", (d) => Y(d.v, d.c)).attr("r", pointRadius)
      .attr("fill", (d) => color(d.r.name))
      .attr("fill-opacity", animate ? 0 : pointOpacity)
      .on("mousemove", (event, d) =>
        showTip(event, `${d.r.name ? `<b>${d.r.name}</b><br>` : ""}${valueFormat(d.v)}${unit}`))
      .on("mouseleave", hideTip);

    if (animate) {
      rain.transition().duration(400).delay((d) => d.r.i * 150 + 300).attr("opacity", null).attr("fill-opacity", pointOpacity);
    }
  }

  return root.node();
}