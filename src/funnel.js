import { funnelChart } from "./components/funnel.js";

const funnel = [
    { stage: "Visits", users: 10000 },
    { stage: "Signups", users: 3400 },
    { stage: "Activations", users: 1450 },
    { stage: "Purchases", users: 520 }
];

export function exampleFunnelChart() {
    return funnelChart([...funnel], { value: "users", align: "center" })

}

export function exampleVerticalFunnelChart() {
    return funnelChart([...funnel], {
        value: "users",
        align: "left",
        width: 460,
        barHeight: 40,
        gap: 36,
        margin: { top: 16, right: 110, bottom: 16, left: 16 }
    })

}

export function exampleCustomColorFunnelChart() {
    return funnelChart([...funnel], {
        value: "users",
        valueLabel: "users",
        colors: ["#6366f1", "#8b5cf6", "#ec4899"],
        width: 460,
        barHeight: 40,
        gap: 36,
        margin: { top: 16, right: 110, bottom: 16, left: 16 }
    })

}