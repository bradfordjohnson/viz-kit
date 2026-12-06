import fs from "node:fs";
import path from "node:path";

const SRC_DIR = path.resolve("src/components");
const LIB_DIR = path.resolve("lib");

fs.rmSync(LIB_DIR, { recursive: true, force: true });
fs.mkdirSync(LIB_DIR, { recursive: true });

const files = fs.readdirSync(SRC_DIR).filter((f) => f.endsWith(".js")).sort();

for (const file of files) {
  const src = fs.readFileSync(path.join(SRC_DIR, file), "utf8");
  const out = src.replace(/from\s+(["'])npm:([^"']+)\1/g, 'from "$2"');
  fs.writeFileSync(path.join(LIB_DIR, file), out, "utf8");
}

const chartExports = files
  .filter((f) => f !== "shared.js")
  .map((f) => `export * from "./${f}";`);

const barrel = `${chartExports.join("\n")}\nexport { PALETTE } from "./shared.js";\n`;

fs.writeFileSync(path.join(LIB_DIR, "index.js"), barrel, "utf8");
console.log(`Built ${files.length + 1} files in lib/`);
