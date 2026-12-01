import * as d3 from "npm:d3";
import { barChart } from "./components/bar.js";
import { raincloudChart } from "./components/raincloud.js";
import { funnelChart } from "./components/funnel.js";
import { lineChart } from "./components/line.js";
import { treemapChart } from "./components/treemap.js";

// ---------------------------------------------------------------------------
// Shared setup
// ---------------------------------------------------------------------------

// Every example is sized for a half-width card. Options passed to a card chart override these.
const size = { width: 460, height: 320 };
const sized = (chart) => (data, options) => chart(data, { ...size, ...options });

const barCard = sized(barChart);
const raincloudCard = sized(raincloudChart);
const funnelCard = sized(funnelChart);
const lineCard = sized(lineChart);
const treemapCard = sized(treemapChart);

// Palette for the custom-color examples. Charts with fewer groups use the first few.
const accent = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#64748b"];

// Seeded random source: one per dataset, so every load draws the same numbers.
const normal = (seed) => d3.randomNormal.source(d3.randomLcg(seed));

// { a: 1, b: 2 } -> [{ [key]: "a", [value]: 1 }, { [key]: "b", [value]: 2 }]
const rows = (flat, key, value) =>
    Object.entries(flat).map(([k, v]) => ({ [key]: k, [value]: v }));

// { x: { a: 1, b: 2 } } -> [{ [outer]: "x", [inner]: "a", [value]: 1 }, { [outer]: "x", [inner]: "b", [value]: 2 }]
const nestedRows = (nested, outer, inner, value) =>
    Object.entries(nested).flatMap(([o, flat]) =>
        Object.entries(flat).map(([i, v]) => ({ [outer]: o, [inner]: i, [value]: v })));

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const metric = rows({ a: 4200, b: 2300, c: 3100, d: 1800, e: 1250, f: 640 }, "category", "metric");

const plans = nestedRows({
    Americas: { Free: 5200, Pro: 1400 },
    Europe: { Free: 3900, Pro: 1250 },
    APAC: { Free: 4600, Pro: 820 },
    Africa: { Free: 1500, Pro: 210 },
}, "region", "plan", "users");

const satisfaction = nestedRows({
    Onboarding: { Positive: 210, Neutral: 90, Negative: 40 },
    Dashboard: { Positive: 320, Neutral: 110, Negative: 35 },
    "Mobile app": { Positive: 180, Neutral: 95, Negative: 85 },
    API: { Positive: 140, Neutral: 40, Negative: 20 },
    Billing: { Positive: 90, Neutral: 70, Negative: 75 },
    Support: { Positive: 260, Neutral: 80, Negative: 60 },
}, "area", "rating", "responses");

const rand = normal(7);
const sessions = [
    { device: "Desktop", n: 120, mu: 8.5, sd: 3.2 },
    { device: "Mobile", n: 160, mu: 4.2, sd: 2.1 },
    { device: "Tablet", n: 70, mu: 6.0, sd: 2.6 },
].flatMap(({ device, n, mu, sd }) => {
    const draw = rand(mu, sd);
    return d3.range(n).map(() => ({
        device,
        minutes: Math.max(0.2, draw()), // no negative session lengths
    }));
});

const funnel = rows({ Visits: 10000, Signups: 3400, Activations: 1450, Purchases: 520 }, "stage", "users");

const weeks = d3.range(26).map((w) => new Date(Date.UTC(2026, 0, 5) + w * 7 * 864e5));
const noise = normal(21);
export const traffic = [
    { channel: "a", base: 4000, growth: 90, sd: 150 },
    { channel: "b", base: 2600, growth: 40, sd: 220 },
    { channel: "c", base: 1200, growth: 25, sd: 90 },
    { channel: "d", base: 900, growth: 5, sd: 60 },
].flatMap(({ channel, base, growth, sd }) => {
    const draw = noise(0, sd);
    return weeks.map((week, w) => ({ week, channel, sessions: Math.round(base + growth * w + draw()) }));
});

const wobble = normal(5)(0, 250);
const dau = d3.range(90).map((d) => ({
    day: new Date(Date.UTC(2026, 0, 1) + d * 864e5),
    users: Math.round(12000 + d * 45 + 900 * Math.sin((d * 2 * Math.PI) / 7) + wobble()),
}));

export const retention = [
    { cohort: "Jan", floor: 0.22, decay: 0.45 },
    { cohort: "Feb", floor: 0.26, decay: 0.40 },
    { cohort: "Mar", floor: 0.31, decay: 0.36 },
].flatMap(({ cohort, floor, decay }) =>
    d3.range(13).map((week) => ({
        cohort,
        week,
        retained: +(floor + (1 - floor) * Math.exp(-decay * week)).toFixed(3),
    })));

const storage = rows({ Video: 412, Photos: 268, Apps: 154, Documents: 96, Music: 71, Other: 38 }, "type", "gb");

export const spend = nestedRows({
    Platform: { Compute: 182, Storage: 64, Network: 38 },
    Data: { Compute: 96, Storage: 140, Warehouse: 118 },
    Product: { Compute: 74, CDN: 52, Database: 61, Search: 33 },
}, "team", "service", "cost");

const population = nestedRows({
    Asia: { India: 1430, China: 1410, Indonesia: 277, Japan: 124 },
    Africa: { Nigeria: 224, Ethiopia: 126, Egypt: 112 },
    Americas: { "United States": 335, Brazil: 216, Mexico: 128 },
    Europe: { Russia: 144, Germany: 84 },
}, "continent", "country", "people");

// ---------------------------------------------------------------------------
// Bar
// ---------------------------------------------------------------------------

export const exampleBarChart = () =>
    barCard(metric, {
        category: "category",
        value: "metric",
        valueLabel: "metric",
        orient: "horizontal",
        sort: "desc",
        margin: { left: 70 },
    });

export const exampleGroupedBarChart = () =>
    barCard(plans, {
        category: "region",
        value: "users",
        series: "plan",
        mode: "grouped",
        valueLabel: "users",
    });

export const exampleStackedBarChart = () =>
    barCard(satisfaction, {
        category: "area",
        value: "responses",
        series: "rating",
        mode: "percent",
        orient: "horizontal",
        margin: { left: 90 },
        colors: ["#59a14f", "#bab0ab", "#e15759"],
    });

// ---------------------------------------------------------------------------
// Raincloud
// ---------------------------------------------------------------------------

const sessionOptions = { value: "minutes", valueLabel: "min" };
const rainTight = { cloudHeight: 60, gap: 20 };      // smaller clouds so a card fits several groups

export const exampleRaincloudChart = () =>
    raincloudCard(sessions, { ...sessionOptions, group: "device" });

export const exampleVerticalRaincloudChart = () =>
    raincloudCard(sessions, {
        ...sessionOptions,
        ...rainTight,
        group: "device",
        orient: "vertical",
        axisLabel: "Session length (minutes) ↑",
        height: 360,
        rainHeight: 30,
    });

export const exampleSoloRaincloudChart = () =>
    raincloudCard(sessions, {
        ...sessionOptions,
        ...rainTight,
        axisLabel: "Session length (minutes) →",
        rainHeight: 30,
        margin: { left: 24 },
    });

export const exampleDryRaincloudChart = () =>
    raincloudCard(sessions, {
        ...sessionOptions,
        ...rainTight,
        group: "device",
        densityScale: "group",
        bandwidth: 0.6,
        showRain: false,
        colors: accent.slice(0, 3),
        margin: { left: 90 },
    });

// ---------------------------------------------------------------------------
// Funnel
// ---------------------------------------------------------------------------

const funnelCompact = { barHeight: 40, gap: 36, margin: { right: 110 } };

export const exampleFunnelChart = () =>
    funnelCard(funnel, { value: "users" });

export const exampleVerticalFunnelChart = () =>
    funnelCard(funnel, { ...funnelCompact, value: "users", align: "left" });

export const exampleCustomColorFunnelChart = () =>
    funnelCard(funnel, { ...funnelCompact, value: "users", valueLabel: "users", colors: accent.slice(0, 3) });

// ---------------------------------------------------------------------------
// Line
// ---------------------------------------------------------------------------

const trafficOptions = { x: "week", value: "sessions", valueLabel: "sessions" };

export const exampleLineChart = () =>
    lineCard(traffic, {
        ...trafficOptions,
        series: "channel",
        axisLabel: "Weekly sessions ↑",
    });

export const exampleDirectLabelLineChart = () =>
    lineCard(traffic, {
        ...trafficOptions,
        series: "channel",
        legend: "end",
        margin: { right: 80 },
    });

export const exampleSmoothLineChart = () =>
    lineCard(dau, {
        x: "day",
        value: "users",
        valueLabel: "users",
        area: true,
        curve: "monotone",
        zero: false,
    });

export const exampleStepsLineChart = () =>
    lineCard(traffic.filter((d) => d.channel === "a"), {
        ...trafficOptions,
        curve: "step",
        showPoints: true,
    });

export const exampleNumericAxisXLineChart = () =>
    lineCard(retention, {
        x: "week",
        value: "retained",
        series: "cohort",
        curve: "monotone",
        legend: "end",
        margin: { right: 70 },
        valueFormat: d3.format(".0%"),
        xFormat: d3.format("d"),
    });

export const exampleCustomColorLineChart = () =>
    lineCard(traffic, {
        ...trafficOptions,
        series: "channel",
        strokeWidth: 3,
        showGrid: false,
        colors: accent.slice(0, 4),
    });

// ---------------------------------------------------------------------------
// Treemap
// ---------------------------------------------------------------------------

const spendOptions = { name: "service", value: "cost", group: "team", valueLabel: "$K" };

export const exampleTreemapChart = () =>
    treemapCard(storage, { name: "type", value: "gb", valueLabel: "GB" });

export const exampleGroupedTreemapChart = () =>
    treemapCard(spend, spendOptions);

export const exampleNestedTreemapChart = () =>
    treemapCard(population, {
        name: "country",
        value: "people",
        group: "continent",
        valueLabel: "M people",
    });

export const exampleStyledTreemapChart = () =>
    treemapCard(spend, {
        ...spendOptions,
        colorBy: "name",
        gap: 3,
        radius: 8,
        showValues: false,
        colors: accent,
    });