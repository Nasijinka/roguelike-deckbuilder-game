// Tide Lantern — hand-in program for the make.fun roguelike deckbuilder bounty.
//
// The game itself is plain static files under game/ (index.html, style.css and
// ES modules under game/src/, no build step, no network). This program copies
// game/ and screenshots/ from beside itself into the output directory — /output
// in the grader, or MAKEFUN_OUTPUT_DIR locally — and writes dossier.json there
// with the kit's vendored buildDossier, which is what the judge reads.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   (then open the printed address)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the gate's: at most 4 screenshots of 256 KiB, game/ within its
// file, byte and path limits, dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  const shots = join(here, 'screenshots');
  if (existsSync(shots)) {
    cpSync(shots, join(out, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Tide Lantern handed in: game/, screenshots/ and dossier.json written to ${out}`);
}

handIn();
