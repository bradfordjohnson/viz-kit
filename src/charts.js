import * as d3 from "npm:d3";
import { barChart } from "./components/bar.js";
import { raincloudChart } from "./components/raincloud.js";
import { funnelChart } from "./components/funnel.js";

export function exampleBarChart() {
    const metric = [
        { category: "a", metric: 4200 },
        { category: "b", metric: 2300 },
        { category: "c", metric: 3100 },
        { category: "d", metric: 1800 },
        { category: "e", metric: 1250 },
        { category: "f", metric: 640 },
    ];

    const size = { width: 460, height: 320 };
    return barChart(metric, {
        ...size,
        category: "category",
        value: "metric",
        valueLabel: "metric",
        orient: "horizontal",
        sort: "desc",
        margin: { left: 70 },
    });
}

export function exampleGroupedBarChart() {
    const plans = [
        { region: "Americas", plan: "Free", users: 5200 },
        { region: "Americas", plan: "Pro", users: 1400 },
        { region: "Europe", plan: "Free", users: 3900 },
        { region: "Europe", plan: "Pro", users: 1250 },
        { region: "APAC", plan: "Free", users: 4600 },
        { region: "APAC", plan: "Pro", users: 820 },
        { region: "Africa", plan: "Free", users: 1500 },
        { region: "Africa", plan: "Pro", users: 210 },
    ];

    const size = { width: 460, height: 320 };
    return barChart(plans, {
        ...size,
        category: "region",
        value: "users",
        series: "plan",
        mode: "grouped",
        valueLabel: "users",
    });
}

export function exampleStackedBarChart() {
    const satisfaction = [
        { area: "Onboarding", rating: "Positive", responses: 210 },
        { area: "Onboarding", rating: "Neutral", responses: 90 },
        { area: "Onboarding", rating: "Negative", responses: 40 },
        { area: "Dashboard", rating: "Positive", responses: 320 },
        { area: "Dashboard", rating: "Neutral", responses: 110 },
        { area: "Dashboard", rating: "Negative", responses: 35 },
        { area: "Mobile app", rating: "Positive", responses: 180 },
        { area: "Mobile app", rating: "Neutral", responses: 95 },
        { area: "Mobile app", rating: "Negative", responses: 85 },
        { area: "API", rating: "Positive", responses: 140 },
        { area: "API", rating: "Neutral", responses: 40 },
        { area: "API", rating: "Negative", responses: 20 },
        { area: "Billing", rating: "Positive", responses: 90 },
        { area: "Billing", rating: "Neutral", responses: 70 },
        { area: "Billing", rating: "Negative", responses: 75 },
        { area: "Support", rating: "Positive", responses: 260 },
        { area: "Support", rating: "Neutral", responses: 80 },
        { area: "Support", rating: "Negative", responses: 60 },
    ];

    const size = { width: 460, height: 320 };
    return barChart(satisfaction, {
        ...size,
        category: "area",
        value: "responses",
        series: "rating",
        mode: "percent",
        orient: "horizontal",
        margin: { left: 90 },
        colors: ["#59a14f", "#bab0ab", "#e15759"],
    });
}

const rand = d3.randomNormal.source(d3.randomLcg(7));

const spec = [
    { device: "Desktop", n: 120, mu: 8.5, sd: 3.2 },
    { device: "Mobile", n: 160, mu: 4.2, sd: 2.1 },
    { device: "Tablet", n: 70, mu: 6.0, sd: 2.6 },
];

const sessions = spec.flatMap(({ device, n, mu, sd }) => {
    const draw = rand(mu, sd);
    return d3.range(n).map(() => ({
        device,
        minutes: Math.max(0.2, draw()), // no negative session lengths
    }));
});

export function exampleRaincloudChart() {
    return raincloudChart([...sessions], { group: "device", value: "minutes" });
}

export function exampleVerticalRaincloudChart() {
    return raincloudChart(sessions, {
        group: "device",
        value: "minutes",
        valueLabel: "min",
        axisLabel: "Session length (minutes) ↑",
        orient: "vertical",
        height: 360,
        cloudHeight: 60,
        rainHeight: 30,
        gap: 20,
    });
}

export function exampleSoloRaincloudChart() {
    return raincloudChart(sessions, {
        value: "minutes",
        valueLabel: "min",
        axisLabel: "Session length (minutes) →",
        width: 460,
        cloudHeight: 60,
        rainHeight: 30,
        margin: { left: 24 },
    });
}

export function exampleDryRaincloudChart() {
    return raincloudChart(sessions, {
        group: "device",
        value: "minutes",
        densityScale: "group",
        bandwidth: 0.6,
        showRain: false,
        colors: ["#6366f1", "#8b5cf6", "#ec4899"],
        width: 460,
        cloudHeight: 60,
        gap: 20,
        margin: { left: 90 },
    });
}

const funnel = [
    { stage: "Visits", users: 10000 },
    { stage: "Signups", users: 3400 },
    { stage: "Activations", users: 1450 },
    { stage: "Purchases", users: 520 },
];

export function exampleFunnelChart() {
    return funnelChart([...funnel], { value: "users", align: "center" });
}

export function exampleVerticalFunnelChart() {
    return funnelChart([...funnel], {
        value: "users",
        align: "left",
        width: 460,
        barHeight: 40,
        gap: 36,
        margin: { top: 16, right: 110, bottom: 16, left: 16 },
    });
}

export function exampleCustomColorFunnelChart() {
    return funnelChart([...funnel], {
        value: "users",
        valueLabel: "users",
        colors: ["#6366f1", "#8b5cf6", "#ec4899"],
        width: 460,
        barHeight: 40,
        gap: 36,
        margin: { top: 16, right: 110, bottom: 16, left: 16 },
    });
}
