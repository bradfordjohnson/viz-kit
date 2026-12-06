import test from "node:test";
import assert from "node:assert/strict";
import { parseHTML } from "linkedom";

const { document } = parseHTML("<!doctype html><html><body></body></html>");
globalThis.document = document;

const lib = await import("../lib/index.js");
const {
  barChart,
  funnelChart,
  heatmapChart,
  lineChart,
  raincloudChart,
  sankeyChart,
  scatterChart,
  treemapChart,
  waterfallChart,
} = lib;

function assertRenders(el) {
  assert.ok(el, "chart returned a root element");
  assert.equal(el.tagName, "DIV");
  const svg = el.querySelector("svg");
  assert.ok(svg, "chart contains an <svg>");
  assert.ok(svg.children.length > 0, "<svg> has rendered children");
}

const barData = [
  { category: "Q1", series: "Web", value: 120 },
  { category: "Q1", series: "Mobile", value: 80 },
  { category: "Q2", series: "Web", value: 150 },
  { category: "Q2", series: "Mobile", value: 95 },
];

const funnelData = [
  { stage: "Visit", users: 1000 },
  { stage: "Signup", users: 420 },
  { stage: "Active", users: 180 },
];

const heatmapData = [
  { x: "W1", y: "Jan", value: 0.8 },
  { x: "W2", y: "Jan", value: 0.5 },
  { x: "W1", y: "Feb", value: -0.2 },
];

const lineData = [
  { x: new Date("2025-01-01"), series: "A", value: 10 },
  { x: new Date("2025-02-01"), series: "A", value: 25 },
  { x: new Date("2025-01-01"), series: "B", value: 15 },
  { x: new Date("2025-02-01"), series: "B", value: 20 },
];

const raincloudData = [
  { group: "A", value: 10 },
  { group: "A", value: 14 },
  { group: "A", value: 18 },
  { group: "B", value: 22 },
  { group: "B", value: 25 },
  { group: "B", value: 30 },
];

const sankeyLinksData = [
  { source: "Home", target: "Signup", users: 300 },
  { source: "Signup", target: "Paid", users: 120 },
];

const sankeyStepsData = [
  { channel: "Organic", landing: "Docs", outcome: "Signup", users: 150 },
  { channel: "Paid", landing: "Pricing", outcome: "Bounce", users: 90 },
];

const scatterData = [
  { x: 10, y: 20, series: "A", size: 5, label: "p1" },
  { x: 30, y: 45, series: "A", size: 12, label: "p2" },
  { x: 50, y: 35, series: "B", size: 8, label: "p3" },
  { x: 80, y: 70, series: "B", size: 16, label: "p4" },
];

const treemapData = [
  { name: "Compute", group: "Infra", sub: "Core", cost: 400 },
  { name: "Storage", group: "Infra", sub: "Data", cost: 250 },
  { name: "Ads", group: "Growth", sub: "Paid", cost: 300 },
];

const waterfallData = [
  { category: "Start", value: 100, start: true },
  { category: "New", value: 40, start: false },
  { category: "Churn", value: -15, start: false },
];

const cases = [
  ["barChart simple", () => barChart(barData.slice(0, 2), { value: "value" })],
  ["barChart stacked", () => barChart(barData, { value: "value", series: "series", mode: "stacked" })],
  ["barChart grouped", () => barChart(barData, { value: "value", series: "series", mode: "grouped" })],
  ["barChart percent horizontal", () => barChart(barData, { value: "value", series: "series", mode: "percent", orient: "horizontal" })],

  ["funnelChart center", () => funnelChart(funnelData, { value: "users", align: "center" })],
  ["funnelChart left", () => funnelChart(funnelData, { value: "users", align: "left" })],

  ["heatmapChart sequential", () => heatmapChart(heatmapData, { value: "value", scale: "sequential" })],
  ["heatmapChart diverging", () => heatmapChart(heatmapData, { value: "value", scale: "diverging", midpoint: 0 })],

  ["lineChart single", () => lineChart(lineData.slice(0, 2), { value: "value" })],
  ["lineChart multi area end-legend", () => lineChart(lineData, { value: "value", series: "series", area: true, legend: "end" })],
  ["lineChart step", () => lineChart(lineData, { value: "value", series: "series", curve: "step" })],

  ["raincloudChart horizontal", () => raincloudChart(raincloudData, { value: "value", group: "group", orient: "horizontal" })],
  ["raincloudChart vertical", () => raincloudChart(raincloudData, { value: "value", group: "group", orient: "vertical" })],

  ["sankeyChart links", () => sankeyChart(sankeyLinksData, { value: "users" })],
  ["sankeyChart steps", () => sankeyChart(sankeyStepsData, { value: "users", steps: ["channel", "landing", "outcome"] })],

  ["scatterChart basic", () => scatterChart(scatterData, { x: "x", y: "y" })],
  ["scatterChart trend + size + labels", () => scatterChart(scatterData, { x: "x", y: "y", series: "series", size: "size", label: "label", showLabels: 2, trend: "linear" })],
  ["scatterChart log", () => scatterChart(scatterData, { x: "x", y: "y", xScale: "log", yScale: "log" })],

  ["treemapChart flat", () => treemapChart(treemapData, { value: "cost" })],
  ["treemapChart nested groups", () => treemapChart(treemapData, { value: "cost", group: ["group", "sub"], colorBy: "group" })],

  ["waterfallChart vertical", () => waterfallChart(waterfallData, { value: "value", total: "start", endLabel: "End" })],
  ["waterfallChart horizontal", () => waterfallChart(waterfallData, { value: "value", total: "start", orient: "horizontal" })],
];

for (const [name, render] of cases) {
  test(name, () => {
    assertRenders(render());
  });
}

test("throws a clear error when required value column is missing", () => {
  assert.throws(
    () => barChart(barData, { value: "nonexistent" }),
    /barChart: pass \{ value: "<column>" \}/
  );
});

test("every exported chart has at least one test case", () => {
  const chartExports = Object.keys(lib).filter((name) => name.endsWith("Chart"));
  for (const chartName of chartExports) {
    assert.ok(
      cases.some(([caseName]) => caseName.startsWith(`${chartName} `)),
      `Missing test case(s) for ${chartName} in test/charts.test.js`
    );
  }
});
