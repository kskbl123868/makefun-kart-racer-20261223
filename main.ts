import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
mkdirSync(outputDir, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(import.meta.dirname, folder), join(outputDir, folder), { recursive: true });
}

const dossier = await buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
