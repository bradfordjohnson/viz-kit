import fs from "node:fs";

const logoSvg = fs.readFileSync(new URL("./src/assets/logo.svg", import.meta.url), "utf8");

function logo(size = 32) {
  return logoSvg.replace(
    /<svg\b([^>]*)>/i,
    `<svg$1 style="width: ${size}px; height: ${size}px; min-width: ${size}px; flex-shrink: 0;">`
  );
}

// See https://observablehq.com/framework/config for documentation.
export default {
  // The app’s title; used in the sidebar and webpage titles.
  title: "Viz Kit",

  // The pages and sections in the sidebar. If you don’t specify this option,
  // all pages will be listed in alphabetical order. Listing pages explicitly
  // lets you organize them into sections and have unlisted pages.
  // pages: [
  //   {
  //     name: "Examples",
  //     pages: [
  //       {name: "Dashboard", path: "/example-dashboard"},
  //       {name: "Report", path: "/example-report"}
  //     ]
  //   }
  // ],
  pages: [
    // {name: "What is Framework?", path: "/what-is-framework"},
    // {name: "Getting started", path: "/getting-started"},
    // {name: "Deploying", path: "/deploying"},
    // {name: "Embedding", path: "/embeds"},
    {
      name: "Components",
      open: true,
      pages: [
        {name: "Raincloud", path: "/charts/raincloud"},
        {name: "Funnel", path: "/charts/funnel"},
        {name: "Bar", path: "/charts/bar"},
        {name: "Line", path: "/charts/line"},
        {name: "Treemap", path: "/charts/treemap"},
        {name: "Scatter", path: "/charts/scatter"},
        {name: "Heatmap", path: "/charts/heatmap"},
        {name:"Sankey", path: "/charts/sankey"},
        {name: "Waterfall", path: "/charts/waterfall"}
      ]
    }
  ],
  // style: "style.css",
  // Content to add to the head of the page, e.g. for a favicon:
  head: ({path}) => `
    <link rel="icon" href="/assets/logo.svg" type="image/svg+xml">
    <link rel="canonical" href="https://viz-kit.fordjohnson.com${path.replace(/\/index$/, "/")}">
    <script type="module" src="/assets/analytics.js"></script>
  `,
  // The path to the source root.
  root: "src",
  // Some additional configuration options and their defaults:
  theme: "light", // "default", // try "light", "dark", "slate", etc.
  // header: "", // what to show in the header (HTML)
  home: `<span style="display: inline-flex; align-items: center; font-weight: 500; gap: 0.5rem; color: var(--theme-foreground);" data-track-click="true" data-ui-section="sidebar">
          ${logo(32)} Viz Kit
        </span>`,
  header: `<div style="display: flex; flex-grow: 1; align-items: center; justify-content: space-between; white-space: nowrap;">
    <div>
      <a href="/" class="hide-if-sidebar" style="display: flex; align-items: center; gap: 0.5rem;" data-ui-section="page header nav">
        ${logo()} Viz Kit
      </a>
    </div>
    <div style="display: flex; align-items: center; gap: 1rem; font-size: 14px; ">
      <a class="hide-if-small" target="_blank" title="Portfolio" href="https://fordjohnson.com" data-ui-section="navbar"><span>Ford Johnson</span></a>
      <a class="hide-if-small" target="_blank" title="GitHub" href="https://github.com/bradfordjohnson/viz-kit" data-ui-section="navbar"><span>GitHub</span></a>
    </div>
    <style>
    @media (min-width: calc(640px + 6rem + 272px)) {
      #observablehq-sidebar-toggle:is(:checked, :indeterminate) ~ #observablehq-center .hide-if-sidebar {
        display: none !important;
      }
    }
    </style>`,
  // footer: '<a href="https://fordjohnson.com" data-ui-section="footer">Ford Johnson</a> · <a href="https://github.com/bradfordjohnson/viz-kit" data-ui-section="footer">GitHub</a>',
  // sidebar: true, // whether to show the sidebar
  toc: true, // whether to show the table of contents
  // pager: true, // whether to show previous & next links in the footer
  // output: "dist", // path to the output root for build
  // search: true, // activate search
  // linkify: true, // convert URLs in Markdown to links
  // typographer: false, // smart quotes and other typographic improvements
  // preserveExtension: false, // drop .html from URLs
  // preserveIndex: false, // drop /index from URLs
};

