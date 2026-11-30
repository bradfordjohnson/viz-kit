import { raincloudChart } from "./components/raincloud.js";
import * as d3 from "npm:d3";

const rand = d3.randomNormal.source(d3.randomLcg(7));

const spec = [
    { device: "Desktop", n: 120, mu: 8.5, sd: 3.2 },
    { device: "Mobile", n: 160, mu: 4.2, sd: 2.1 },
    { device: "Tablet", n: 70, mu: 6.0, sd: 2.6 }
];

const sessions = spec.flatMap(({ device, n, mu, sd }) => {
    const draw = rand(mu, sd);
    return d3.range(n).map(() => ({
        device,
        minutes: Math.max(0.2, draw())   // no negative session lengths
    }));
});

export function exampleRaincloudChart() {
    return raincloudChart([...sessions], { group: "device", value: "minutes" })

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
        gap: 20
    })

}

export function exampleSoloRaincloudChart() {
    return raincloudChart(sessions, {
        value: "minutes",
        valueLabel: "min",
        axisLabel: "Session length (minutes) →",
        width: 460,
        cloudHeight: 60,
        rainHeight: 30,
        margin: { left: 24 }
    })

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
        margin: { left: 90 }
    })

}