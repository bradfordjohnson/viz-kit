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
  footer: '<a href="https://fordjohnson.com" data-ui-section="footer">Ford Johnson</a> · <a href="https://github.com/bradfordjohnson/viz-kit" data-ui-section="footer">GitHub</a>',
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
