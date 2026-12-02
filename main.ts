// Sunpatch Garden Deluxe — make.fun program entry.
// Copies the playable game and its screenshots beside this file into the
// output directory, then builds dossier.json with the vendored library so
// the bytes match what the bounty scorer reproduces.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  const from = join(here, name);
  const to = join(outDir, name);
  if (!existsSync(from)) {
    throw new Error(`missing ${name}/ beside main.ts (looked in ${from})`);
  }
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, force: true });
}

function screenshotProblems(): string[] {
  const problems: string[] = [];
  const dir = join(here, 'screenshots');
  if (!existsSync(dir)) {
    problems.push('screenshots/ directory is missing');
    return problems;
  }
  const names = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  if (names.length === 0) problems.push('screenshots/ holds no image; the first by name is the cover');
  if (names.length > CAPS.screenshots.max) {
    problems.push(`screenshots/ holds ${names.length} files, over the ${CAPS.screenshots.max} allowed`);
  }
  for (const name of names) {
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`screenshots/${name}: use letters, digits and . _ - only, not starting with . or -`);
    }
    const size = statSync(join(dir, name)).size;
    if (size > CAPS.screenshots.max_bytes) {
      problems.push(`screenshots/${name} is ${size} bytes, over the ${CAPS.screenshots.max_bytes} byte cap`);
    }
  }
  return problems;
}

function refuse(error: unknown): void {
  const lines: string[] = [];
  lines.push('Sunpatch Garden Deluxe: dossier refused, nothing was handed in.');
  if (error instanceof DossierError) {
    lines.push(`Reason: ${error.message}`);
    if (error.limit !== null) lines.push(`Cap that refused: ${error.limit}`);
  } else if (error instanceof Error) {
    lines.push(`Reason: ${error.message}`);
  } else {
    lines.push(`Reason: ${String(error)}`);
  }
  if (!existsSync(join(here, 'game', 'index.html'))) {
    lines.push('Check: game/index.html is missing; the game must start there.');
  }
  for (const problem of screenshotProblems()) {
    lines.push(`Check: ${problem}`);
  }
  lines.push('Repair the flagged item, then rebuild the dossier with: MAKEFUN_OUTPUT_DIR=out node main.ts');
  console.error(lines.join('\n'));
  process.exitCode = 1;
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier.json written to ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
}

try {
  main();
} catch (error) {
  refuse(error);
}
