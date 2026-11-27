// Black Friday Deal Finder — hand-in program.
//
// Copies the static site (app/) and its screenshots (screenshots/) into the
// output directory and writes dossier.json there with the kit's buildDossier,
// exactly as the competition's hand-in shape requires. Standard library only;
// the program exits as soon as the hand-in is written.

import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const rootDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(rootDir, "app"), join(outDir, "app"), { recursive: true });
cpSync(join(rootDir, "screenshots"), join(outDir, "screenshots"), {
  recursive: true,
});

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

const appFiles = readdirSync(join(outDir, "app")).length;
const shotFiles = readdirSync(join(outDir, "screenshots")).length;
console.log(
  "deal finder handed in to " + outDir + ": " + appFiles + " app entries, " +
    shotFiles + " screenshots, dossier.json " + dossier.byteLength + " bytes"
);
