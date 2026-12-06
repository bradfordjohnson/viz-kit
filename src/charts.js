import * as d3 from "npm:d3";
import { barChart } from "./components/bar.js";
import { raincloudChart } from "./components/raincloud.js";
import { funnelChart } from "./components/funnel.js";
import { lineChart } from "./components/line.js";
import { treemapChart } from "./components/treemap.js";
import { scatterChart } from "./components/scatter.js";
import { heatmapChart } from "./components/heatmap.js";
import { sankeyChart } from "./components/sankey.js";
import { waterfallChart } from "./components/waterfall.js";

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
const scatterCard = sized(scatterChart);
const heatmapCard = sized(heatmapChart);
const sankeyCard = sized(sankeyChart);
const waterfallCard = sized(waterfallChart);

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

// Scatter: hours studied vs exam score
const hoursStudied = d3.randomUniform.source(d3.randomLcg(3))(0, 10);
const scoreNoise = normal(11)(0, 7);
export const study = d3.range(80).map(() => {
    const hours = hoursStudied();
    return {
        hours: +hours.toFixed(1),
        score: Math.round(Math.min(100, Math.max(0, 45 + 4.5 * hours + scoreNoise()))),
    };
});

// Scatter: marketing channels (spend in $K, signups, attributed revenue in $K)
export const channels = [
    { channel: "Search ads", type: "Paid", spend: 120, signups: 940, revenue: 310 },
    { channel: "Social ads", type: "Paid", spend: 90, signups: 520, revenue: 140 },
    { channel: "Display", type: "Paid", spend: 60, signups: 180, revenue: 40 },
    { channel: "Sponsorships", type: "Paid", spend: 45, signups: 120, revenue: 55 },
    { channel: "SEO", type: "Organic", spend: 30, signups: 880, revenue: 360 },
    { channel: "Blog", type: "Organic", spend: 18, signups: 420, revenue: 120 },
    { channel: "Community", type: "Organic", spend: 12, signups: 260, revenue: 95 },
    { channel: "Newsletter", type: "Organic", spend: 8, signups: 310, revenue: 150 },
    { channel: "Affiliates", type: "Partner", spend: 55, signups: 410, revenue: 205 },
    { channel: "Integrations", type: "Partner", spend: 25, signups: 360, revenue: 230 },
    { channel: "Resellers", type: "Partner", spend: 70, signups: 300, revenue: 180 },
    { channel: "Events", type: "Partner", spend: 80, signups: 150, revenue: 90 },
];

// Scatter: API endpoints, request volume vs p95 latency (log-log)
const rpmExponent = d3.randomUniform.source(d3.randomLcg(5))(1, 5);
const latencyNoise = normal(9)(0, 0.18);
const endpoints = d3.range(60).map((i) => {
    const rpm = Math.round(10 ** rpmExponent());
    return {
        endpoint: `/v1/route-${i + 1}`,
        rpm,
        latency: Math.round(40 * rpm ** 0.18 * Math.exp(latencyNoise())),
    };
});

// Heatmap: weekly retention by signup cohort (a triangle: newer cohorts have fewer weeks)
const cohortJitter = normal(3)(0, 0.01);
export const cohortRetention = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].flatMap((cohort, i) =>
    d3.range(8 - i).map((week) => {
        const floor = 0.18 + 0.025 * i;
        const decay = 0.5 - 0.03 * i;
        const base = floor + (1 - floor) * Math.exp(-decay * week);
        return { cohort, week, retained: week === 0 ? 1 : +(base + cohortJitter()).toFixed(3) };
    }));

// Heatmap: sessions by weekday and hour
const hourNoise = normal(13)(0, 6);
const activity = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].flatMap((day, di) =>
    d3.range(24).map((hour) => {
        const workday = di < 5 ? 1 : 0.45;
        const peak = Math.exp(-((hour - 14) ** 2) / 30) + 0.6 * Math.exp(-((hour - 10) ** 2) / 12);
        return { day, hour, sessions: Math.max(0, Math.round(10 + 120 * workday * peak + hourNoise())) };
    }));

// Heatmap: correlation matrix (symmetric)
const metricNames = ["Sessions", "Signups", "Revenue", "Churn", "NPS"];
const correlation = [
    [1.00, 0.82, 0.64, -0.38, 0.21],
    [0.82, 1.00, 0.71, -0.45, 0.33],
    [0.64, 0.71, 1.00, -0.52, 0.41],
    [-0.38, -0.45, -0.52, 1.00, -0.67],
    [0.21, 0.33, 0.41, -0.67, 1.00],
];
const correlations = metricNames.flatMap((a, i) => metricNames.map((b, j) => ({ a, b, r: correlation[i][j] })));

// Sankey (links): where signups come from, which plan they pick, and what happens next
export const signupFlow = [
    ["Search", "Trial", 5000],
    ["Social", "Trial", 2800],
    ["Email", "Trial", 1500],
    ["Referral", "Trial", 1500],
    ["Trial", "Paid", 4300],
    ["Trial", "Churned", 6500],
    ["Paid", "Active", 2400],
    ["Paid", "Churned", 1900]
].map(([source, target, users]) => ({ source, target, users }));

// Sankey (steps): one row per visitor path; paths that end early leave later columns empty
export const journeys = [
    ["Search", "Pricing", "Signup", "Free", 420],
    ["Search", "Pricing", "Signup", "Pro", 380],
    ["Search", "Pricing", "Bounce", null, 500],
    ["Search", "Docs", "Signup", "Free", 450],
    ["Search", "Docs", "Signup", "Pro", 150],
    ["Search", "Docs", "Bounce", null, 900],
    ["Social", "Blog", "Signup", "Free", 260],
    ["Social", "Blog", "Signup", "Pro", 40],
    ["Social", "Blog", "Bounce", null, 1200],
    ["Social", "Pricing", "Signup", "Free", 110],
    ["Social", "Pricing", "Signup", "Pro", 40],
    ["Social", "Pricing", "Bounce", null, 250],
    ["Email", "Pricing", "Signup", "Free", 150],
    ["Email", "Pricing", "Signup", "Pro", 300],
    ["Email", "Pricing", "Bounce", null, 150],
    ["Email", "Docs", "Signup", "Free", 120],
    ["Email", "Docs", "Signup", "Pro", 80],
    ["Email", "Docs", "Bounce", null, 100],
].map(([channel, landing, outcome, plan, users]) => ({ channel, landing, outcome, plan, users }));

// Waterfall: monthly recurring revenue bridge ($K); the first row is a total, the last is added with endLabel
export const mrrBridge = [
    { step: "Starting MRR", change: 120, start: true },
    { step: "New", change: 18 },
    { step: "Expansion", change: 9.5 },
    { step: "Contraction", change: -4.2 },
    { step: "Churn", change: -11.3 },
];

// Waterfall: profit bridge ($K) with a subtotal row (a total row with no value shows the running total)
export const profitBridge = [
    { item: "Revenue", amount: 500, subtotal: true },
    { item: "Cost of goods", amount: -210 },
    { item: "Gross profit", amount: null, subtotal: true },
    { item: "Operating expenses", amount: -180 },
    { item: "Other income", amount: 20 },
    { item: "Taxes", amount: -45 },
];

// Waterfall: quarterly cash flow ($K) that dips below zero
export const cashFlow = [
    { quarter: "Opening cash", net: 40, opening: true },
    { quarter: "Q1", net: -55 },
    { quarter: "Q2", net: 30 },
    { quarter: "Q3", net: -45 },
    { quarter: "Q4", net: 80 },
];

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

// ---------------------------------------------------------------------------
// Scatter
// ---------------------------------------------------------------------------

export const exampleScatterChart = () =>
    scatterCard(study, {
        x: "hours",
        y: "score",
        trend: "linear",
        xLabel: "Hours studied →",
        yLabel: "Exam score ↑",
    });

export const exampleBubbleScatterChart = () =>
    scatterCard(channels, {
        x: "spend",
        y: "signups",
        series: "type",
        size: "revenue",
        label: "channel",
        showLabels: 4,
        xLabel: "Spend ($K) →",
        yLabel: "Signups ↑",
    });

export const exampleLogScatterChart = () =>
    scatterCard(endpoints, {
        x: "rpm",
        y: "latency",
        label: "endpoint",
        showLabels: 3,
        trend: "linear",
        xScale: "log",
        yScale: "log",
        xLabel: "Requests per minute →",
        yLabel: "p95 latency (ms) ↑",
    });

// ---------------------------------------------------------------------------
// Heatmap
// ---------------------------------------------------------------------------

export const exampleHeatmapChart = () =>
    heatmapCard(cohortRetention, {
        x: "week",
        y: "cohort",
        value: "retained",
        valueFormat: d3.format(".0%"),
        xLabel: "Weeks since signup →",
    });

export const exampleHourlyHeatmapChart = () =>
    heatmapCard(activity, {
        x: "hour",
        y: "day",
        value: "sessions",
        valueLabel: "sessions",
        colors: [accent[4]],
        xLabel: "Hour of day →",
    });

export const exampleCorrelationHeatmapChart = () =>
    heatmapCard(correlations, {
        x: "b",
        y: "a",
        value: "r",
        scale: "diverging",
        domain: [-1, 1],
        valueFormat: d3.format(".2f"),
    });

// ---------------------------------------------------------------------------
// Sankey
// ---------------------------------------------------------------------------

export const exampleSankeyChart = () =>
    sankeyCard(signupFlow, { value: "users", valueLabel: "users" });

export const exampleJourneySankeyChart = () =>
    sankeyCard(journeys, {
        value: "users",
        valueLabel: "visitors",
        steps: ["channel", "landing", "outcome", "plan"],
        stepLabels: ["Channel", "Landing page", "Outcome", "Plan"],
    });

export const exampleLayerSankeyChart = () =>
    sankeyCard(signupFlow, {
        value: "users",
        valueLabel: "users",
        align: "left",
        colorBy: "layer",
        linkColor: "neutral",
        linkOpacity: 0.15,
        showValues: false,
    });

// ---------------------------------------------------------------------------
// Waterfall
// ---------------------------------------------------------------------------

export const exampleWaterfallChart = () =>
    waterfallCard(mrrBridge, {
        category: "step",
        value: "change",
        total: "start",
        endLabel: "Ending MRR",
        valueLabel: "$K",
        valueFormat: d3.format(",.1~f"),
        deltaFormat: d3.format("+,.1~f"),
        axisLabel: "MRR ($K) ↑",
    });

export const exampleHorizontalWaterfallChart = () =>
    waterfallCard(profitBridge, {
        category: "item",
        value: "amount",
        total: "subtotal",
        endLabel: "Net income",
        valueLabel: "$K",
        orient: "horizontal",
    });

export const exampleCashFlowWaterfallChart = () =>
    waterfallCard(cashFlow, {
        category: "quarter",
        value: "net",
        total: "opening",
        endLabel: "Closing cash",
        valueLabel: "$K",
        colors: ["#64748b", "#10b981", "#ec4899"],
    });