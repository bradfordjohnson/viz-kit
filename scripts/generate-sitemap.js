import fs from "node:fs";
import path from "node:path";
import config from "../observablehq.config.js";

const BASE_URL = "https://viz-kit.fordjohnson.com";
const OUTPUT_DIR = path.resolve(config.output ?? "dist");

/**
 * Recursively collect internal route paths from Observable Framework's `pages` config.
 */
function collectRoutes(items, routes = new Set(["/"])) {
  if (!Array.isArray(items)) return routes;
  for (const item of items) {
    if (typeof item?.path === "string" && !/^https?:\/\//.test(item.path)) {
      const normalized = item.path.startsWith("/") ? item.path : `/${item.path}`;
      routes.add(normalized);
    }
    if (Array.isArray(item?.pages)) {
      collectRoutes(item.pages, routes);
    }
  }
  return routes;
}

function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const routes = [...collectRoutes(config.pages)];
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((route) => `  <url><loc>${escapeXml(`${BASE_URL}${route}`)}</loc></url>`).join("\n")}
</urlset>
`;

fs.mkdirSync(OUTPUT_DIR, { recursive: true });
const outFile = path.join(OUTPUT_DIR, "sitemap.xml");
fs.writeFileSync(outFile, xml, "utf8");
console.log(`Generated ${path.relative(process.cwd(), outFile)} with ${routes.length} URLs`);

const robots = `User-agent: *
Allow: /

Sitemap: ${BASE_URL}/sitemap.xml
`;

const robotsFile = path.join(OUTPUT_DIR, "robots.txt");
fs.writeFileSync(robotsFile, robots, "utf8");
console.log(`Generated ${path.relative(process.cwd(), robotsFile)}`);
