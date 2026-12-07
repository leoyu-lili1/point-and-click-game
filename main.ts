// Lantern Night Market — hand-in program.
//
// What it does, in three steps: carry the playable game (game/) and the
// screenshots (screenshots/) from beside this file into the output folder,
// ask make.fun's dossier library to describe that folder, and write the
// description to dossier.json. The grader rebuilds the same dossier from
// the same files and compares the two byte for byte, so there is nothing
// clever here on purpose: copy, describe, write.
//
// Run with node main.ts. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output.

import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildDossier } from "./vendor/makefun-game.ts";

// This file sits at the repository root, so the game and its screenshots
// sit beside it.
const rootDir = dirname(fileURLToPath(import.meta.url));

// The grader's /output, or a stand-in named by the environment when the
// program is run by hand.
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps the bounty's gate scores the dossier with.
const dossierLimits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// Carry one folder, contents and all, into a fresh destination.
function carryFolder(fromDir, toDir) {
  mkdirSync(toDir, { recursive: true });
  for (const entry of readdirSync(fromDir, { withFileTypes: true })) {
    const source = join(fromDir, entry.name);
    const dest = join(toDir, entry.name);
    if (entry.isDirectory()) {
      carryFolder(source, dest);
    } else if (entry.isFile()) {
      copyFileSync(source, dest);
    }
  }
}

for (const name of ["game", "screenshots"]) {
  carryFolder(join(rootDir, name), join(targetDir, name));
}

const dossierBytes = buildDossier(targetDir, dossierLimits);
writeFileSync(join(targetDir, "dossier.json"), dossierBytes);
console.log(`lantern night market handed in to ${targetDir}`);
