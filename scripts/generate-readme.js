import fs from "node:fs";
import path from "node:path";
import { pages } from "../src/pages.js";

const slugOf = (pagePath) => pagePath.split("/").pop();
const anchorOf = (name) => name.toLowerCase().replace(/\s+/g, "-");

const tableRows = pages.map(({ name, path: pagePath, description }) => {
  const slug = slugOf(pagePath);
  return `| **[${name}](#${anchorOf(name)})** | [\`src/components/${slug}.js\`](./src/components/${slug}.js) | ${description} |`;
});

const sections = pages.map(({ name, path: pagePath }) => {
  const slug = slugOf(pagePath);
  return `### ${name}\n\n![${name} visual](./examples/${slug}-example.svg)`;
});

const readme = `# Viz Kit

[![Deploy](https://github.com/bradfordjohnson/viz-kit/actions/workflows/deploy.yml/badge.svg)](https://github.com/bradfordjohnson/viz-kit/actions/workflows/deploy.yml)
[![Update README](https://github.com/bradfordjohnson/viz-kit/actions/workflows/readme.yml/badge.svg)](https://github.com/bradfordjohnson/viz-kit/actions/workflows/readme.yml)

A collection of custom, minimalist D3 and Observable Plot components designed for clarity, clean typography, and easy reuse across my projects and Observable notebooks.

* **Live Demos:** [viz-kit.fordjohnson.com](https://viz-kit.fordjohnson.com/)
* **Repository:** [bradfordjohnson/viz-kit](https://github.com/bradfordjohnson/viz-kit)

## Install

\`\`\`sh
npm install github:bradfordjohnson/viz-kit
\`\`\`

\`\`\`js
import { barChart } from "viz-kit";
// or: import { barChart } from "viz-kit/bar";
\`\`\`

## Components

| Chart | Source | Description |
|---|---|---|
${tableRows.join("\n")}

${sections.join("\n\n")}
`;

const outFile = path.resolve("README.md");
fs.writeFileSync(outFile, readme, "utf8");
console.log(`Generated ${path.relative(process.cwd(), outFile)} with ${pages.length} components`);
