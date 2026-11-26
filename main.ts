import * as fs from "node:fs";
import * as path from "node:path";

const OUTPUT = "/output";
const APP_DIR = path.join(process.cwd(), "app");
const SHOTS_DIR = path.join(process.cwd(), "screenshots");
const SHOTS_JSON = path.join(process.cwd(), "shots.json");

function fail(msg: string): never {
  console.error("ERROR: " + msg);
  process.exit(1);
}

function copyDir(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

type Shot = { file: string; title: string; width: number; height: number; mobile?: boolean };

const shots: Shot[] = JSON.parse(fs.readFileSync(SHOTS_JSON, "utf8")).shots;
if (!Array.isArray(shots) || shots.length < 3) fail("need at least 3 screenshots in shots.json");

// Validate every shot: file exists, <= 256 KiB, long side <= 1280, short side >= 360.
for (const shot of shots) {
  const p = path.join(SHOTS_DIR, shot.file);
  if (!fs.existsSync(p)) fail("missing screenshot: " + shot.file);
  const size = fs.statSync(p).size;
  if (size > 256 * 1024) fail(shot.file + " is " + size + " bytes, over the 256 KiB limit");
  const longSide = Math.max(shot.width, shot.height);
  const shortSide = Math.min(shot.width, shot.height);
  if (longSide > 1280) fail(shot.file + " long side " + longSide + " exceeds 1280");
  if (shortSide < 360) fail(shot.file + " short side " + shortSide + " under 360");
  if (!shot.title) fail("screenshot " + shot.file + " has no title");
}

// Validate the app: entry page + linked pages exist, no external loads.
const pages = ["index.html", "economy.html", "people.html", "provinces.html", "sources.html"];
for (const page of pages) {
  if (!fs.existsSync(path.join(APP_DIR, page))) fail("missing page: " + page);
}
const html = fs.readFileSync(path.join(APP_DIR, "index.html"), "utf8");
for (const page of pages.slice(1)) {
  if (!html.includes(page)) fail("index.html does not link to " + page);
}
const allHtml = pages.map((p) => fs.readFileSync(path.join(APP_DIR, p), "utf8")).join("\n");
if (/https?:\/\//.test(allHtml.replace(/href="https:\/\/make\.fun[^"]*"/g, ""))) {
  // Allow only the make.fun attribution link; any other external URL is a failure.
  const externals = allHtml.match(/https?:\/\/[^\s"'<>]+/g) || [];
  const bad = externals.filter((u) => !u.startsWith("https://make.fun"));
  if (bad.length > 0) fail("external loads found: " + bad.join(", "));
}

// Build the dossier (same fields the kit's starter assembles).
const outline = [
  { heading: "Overview", content: "Headline 2024 figures: 281.6M people (BPS), $1.40T GDP (World Bank), 5.03% growth, 1.57% inflation, 8.57% poverty." },
  { heading: "Economy", content: "GDP, growth, inflation collapse to a 60-year low, jobs: 149.4M labour force, 4.9% unemployment." },
  { heading: "People", content: "Young population (median age 30.1), 58.8% urban, life expectancy 74.2, HDI 75.02, poverty falling." },
  { heading: "Provinces", content: "West Java 50.35M leads; Java holds 156.9M, about 56% of the country, on ~7% of the land." },
  { heading: "Sources", content: "Every figure traced to BPS, World Bank WDI, UN WPP 2024, OECD 2024, with methods notes." },
];
const dossier = {
  title: "Indonesia in Numbers",
  subtitle: "Population, economy and society of Indonesia — the 2024 figures, with sources",
  description:
    "A five-page statistics site on Indonesia in 2024: population 281.6 million (BPS), GDP $1.40 trillion growing 5.03% (World Bank), inflation 1.57% — the lowest in over sixty years — unemployment 4.9%, poverty 8.57%, life expectancy 74.2 years. Hand-drawn SVG charts, a ranked table of the six biggest provinces, and a full sources-and-methods page. All figures verified against BPS, World Bank WDI and UN World Population Prospects 2024.",
  outline,
  cover: shots[0].file,
  pages: [
    { filename: "index.html", title: "Overview", subtitle: "The world's fourth-largest nation, in figures", description: "Headline 2024 KPIs, population and GDP-growth charts, at-a-glance table.", outline: outline.slice(0, 1) },
    { filename: "economy.html", title: "Economy", subtitle: "$1.40 trillion and still growing above 5%", description: "GDP, inflation, jobs and what drives the economy.", outline: outline.slice(1, 2) },
    { filename: "people.html", title: "People", subtitle: "Young, urbanising, living longer", description: "Age structure, poverty trend, urban-rural divide, health and education.", outline: outline.slice(2, 3) },
    { filename: "provinces.html", title: "Provinces", subtitle: "157 million people live on Java", description: "The six biggest provinces, ranked bars and full table, Java's weight.", outline: outline.slice(3, 4) },
    { filename: "sources.html", title: "Sources", subtitle: "Every figure traced to its publisher and year", description: "Primary sources table, methods notes, and corrections policy.", outline: outline.slice(4, 5) },
  ],
  screenshots: shots.map((s) => ({ filename: s.file, title: s.title, alt: s.title, width: s.width, height: s.height })),
};

// Copy everything to /output.
fs.mkdirSync(OUTPUT, { recursive: true });
copyDir(APP_DIR, path.join(OUTPUT, "app"));
copyDir(SHOTS_DIR, path.join(OUTPUT, "screenshots"));
fs.writeFileSync(path.join(OUTPUT, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");

console.log("OK: copied app/ (" + pages.length + " pages) + screenshots/ (" + shots.length + " shots) to /output");
console.log("OK: wrote /output/dossier.json (" + Object.keys(dossier).length + " top-level fields)");
