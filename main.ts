// Turkey Run — Thanksgiving Escape: the hand-in program.
// One job: copy game/ and screenshots/ to the output directory and write
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22, standard library only. Deterministic: two runs write the same bytes.
// Repo root: the grader runs `node /bot/main.ts` from a foreign working
// directory and sets MAKEFUN_BOT_DIR=/bot, so the env var wins; the cwd
// fallback exists only for local runs launched from the repo root.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(process.env.MAKEFUN_BOT_DIR || process.cwd());
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const gameSource = join(repoRoot, 'game');
const screenshotsSource = join(repoRoot, 'screenshots');

if (!existsSync(gameSource)) throw new Error('main.ts: game/ is missing from the repository');
if (!existsSync(screenshotsSource)) throw new Error('main.ts: screenshots/ is missing from the repository');

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

cpSync(gameSource, join(outputDir, 'game'), { recursive: true });
cpSync(screenshotsSource, join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
