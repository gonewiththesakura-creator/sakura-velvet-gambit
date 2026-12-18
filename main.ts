/**
 * Velvet Gambit — make.fun entry hand-in script (Node 22, standard library + vendor/makefun-game.ts).
 * Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output), validates offline assets,
 * and writes canonical dossier.json.
 */

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  htmlFacts,
  importMapOf,
  isRelativeRef,
  isRelativeSpecifier,
  mappedSpecifier,
  readGameTree,
  resolveGamePath,
  sourceImports,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function validateVelvetGambit(rootDir: string): void {
  const gameDir = join(rootDir, 'game');
  const shotsDir = join(rootDir, 'screenshots');

  const tree = readGameTree(gameDir, CAPS);
  const indexBytes = readFileSync(join(gameDir, 'index.html'), 'utf8');
  const facts = htmlFacts(indexBytes);
  const mapResult = importMapOf(facts);
  if (mapResult.error) {
    throw new Error(`Invalid import map in game/index.html: ${mapResult.error}`);
  }

  const fileSet = new Set(tree.files.map((f) => f.path));
  const checkRef = (ref: string, from: string): string | null => {
    if (ref.startsWith('data:')) return null;
    if (!isRelativeRef(ref)) {
      throw new Error(`Disallowed non-relative reference "${ref}" in ${from}`);
    }
    const target = resolveGamePath(ref, from);
    if (!target || !fileSet.has(target)) {
      throw new Error(`Missing target "${ref}" resolved from ${from}`);
    }
    return target;
  };

  for (const link of facts.links) {
    checkRef(link.href, 'index.html');
  }
  for (const res of facts.resources) {
    checkRef(res.src, 'index.html');
  }

  // Walk script tags and module imports recursively to ensure offline completeness
  const visited = new Set<string>();
  const queue: string[] = [];
  for (const script of facts.scripts) {
    if (script.src) {
      const target = checkRef(script.src, 'index.html');
      if (target && script.type === 'module') queue.push(target);
    } else if (/\bhttps?:\/\//i.test(script.text)) {
      throw new Error('External URL detected in inline script');
    }
  }

  while (queue.length > 0) {
    const modPath = queue.shift()!;
    if (visited.has(modPath)) continue;
    visited.add(modPath);
    const code = readFileSync(join(gameDir, modPath), 'utf8');
    if (/\bhttps?:\/\//i.test(code)) {
      throw new Error(`External URL detected in ${modPath}`);
    }
    for (const spec of sourceImports(code)) {
      if (isRelativeSpecifier(spec)) {
        const next = checkRef(spec, modPath);
        if (next) queue.push(next);
      } else {
        const mapped = mapResult.map ? mappedSpecifier(mapResult.map, spec, modPath) : null;
        if (!mapped) {
          throw new Error(`Unmapped bare specifier "${spec}" in ${modPath}`);
        }
        const next = checkRef(mapped, modPath);
        if (next) queue.push(next);
      }
    }
  }

  if (!existsSync(shotsDir)) {
    throw new Error('Missing screenshots/ directory');
  }
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`Expected 3 or 4 screenshots, found ${shots.length}`);
  }
  for (const name of shots) {
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(name)) {
      throw new Error(`Invalid screenshot filename "${name}"`);
    }
    const st = statSync(join(shotsDir, name));
    if (st.size > 262144) {
      throw new Error(`Screenshot ${name} exceeds 262144 bytes (${st.size})`);
    }
  }
}

function handIn(): void {
  const repoRoot = fileURLToPath(new URL('.', import.meta.url));
  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

  validateVelvetGambit(repoRoot);

  mkdirSync(outDir, { recursive: true });
  for (const sub of ['game', 'screenshots']) {
    const src = join(repoRoot, sub);
    const dest = join(outDir, sub);
    if (existsSync(dest)) {
      rmSync(dest, { recursive: true, force: true });
    }
    cpSync(src, dest, { recursive: true });
    if (!statSync(dest).isDirectory()) {
      throw new Error(`Copied ${sub} is not a directory`);
    }
  }

  const dossierBytes = buildDossier(outDir, CAPS);
  if (dossierBytes.byteLength > 1572864) {
    throw new Error(`Dossier exceeds 1.5 MiB cap (${dossierBytes.byteLength} B)`);
  }
  writeFileSync(join(outDir, 'dossier.json'), dossierBytes);

  const parsed = JSON.parse(Buffer.from(dossierBytes).toString('utf8')) as {
    text: string;
    images: Array<{ name: string }>;
  };
  const textBytes = Buffer.byteLength(parsed.text, 'utf8');
  if (textBytes >= CAPS.text_max_bytes) {
    throw new Error(`Source text reached cap (${textBytes} >= ${CAPS.text_max_bytes})`);
  }
  console.log(
    `Velvet Gambit dossier ready: ${parsed.images.length} shots, text=${textBytes} B, total=${dossierBytes.byteLength} B`,
  );
}

handIn();
