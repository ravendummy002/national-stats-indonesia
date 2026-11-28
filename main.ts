// Indonesia in Numbers — entry program (Node 22, standard library only).
//
// Hands the five-page statistics site in: copies app/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with the kit's vendored library, so the dossier is byte for byte what the
// scorer rebuilds from the same files.
//
// Round-1 fix: the old program located app/, screenshots/ and shots.json
// through process.cwd(), so when the grader ran `node /bot/main.ts` from any
// other working directory it died with ENOENT on shots.json (exit 1) before
// copying anything. Every path here is resolved from this file's own
// directory instead, and the output directory honours MAKEFUN_OUTPUT_DIR
// outside the grader (default /output, as the grader provides).
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts   # local run, writes out/
//   node main.ts                          # grader run, writes /output

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The repository root: the directory holding this file, not the caller's cwd.
const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const appDir = join(here, "app");
const shotsDir = join(here, "screenshots");
if (!existsSync(join(appDir, "index.html"))) {
  console.error("ERROR: app/index.html not found beside main.ts at " + appDir);
  process.exit(1);
}
const shotFiles = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f))
  : [];
if (shotFiles.length < 3) {
  console.error("ERROR: need at least 3 screenshots beside main.ts, found " + shotFiles.length);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// other caps refuse an entry the scorer would refuse (more than 4 screenshots
// or one over 256 KiB; more than 993 app entries or 16 MiB of app files).
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), dossier);

console.log("OK: copied app/ (5 pages) + screenshots/ to " + out);
console.log("OK: wrote dossier.json (" + dossier.length + " bytes)");
