// Pippa and the Sunken Observatory — grader entry point.
//
// The make.fun grader runs this file with Node's type stripping. Our job is
// small and strict: copy the playable game and its screenshots into the
// output directory the grader gives us, then ask the vendored helper to
// describe those files as a dossier.json the judges can inspect.
//
// Nothing here reaches the network, and nothing reads outside this folder
// except the output directory named by MAKEFUN_OUTPUT_DIR.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The two payloads that must travel together: the game itself and the
// screenshots that prove what it looks like.
const payloads = ['game', 'screenshots'] as const;

function copyPayloads(): void {
  mkdirSync(outDir, { recursive: true });
  for (const name of payloads) {
    const from = join(here, name);
    if (!existsSync(from)) {
      throw new Error(`missing ${name}/ beside main.ts`);
    }
    cpSync(from, join(outDir, name), { recursive: true });
  }
}

function writeDossier(): void {
  const dossier = buildDossier(outDir, {
    // Keep the text budget generous enough for the full story module,
    // but bounded so a stray binary can never sneak into the dossier.
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

try {
  copyPayloads();
  writeDossier();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Refused: ${message}`);
  process.exitCode = 1;
}
