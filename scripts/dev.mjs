#!/usr/bin/env node
// Build, serve, and rebuild whenever content/ or src/ changes. Refresh the
// browser to see changes. (Edits to lib/ need a restart: Node caches modules.)

import { watch } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';
import { start } from '../server/server.mjs';
import { ContentError } from '../lib/content.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function safeBuild() {
  try {
    await build();
  } catch (err) {
    console.error(err instanceof ContentError ? `\n${err.message}\n` : err);
  }
}

await safeBuild();
start();

let timer;
for (const dir of ['content', 'src']) {
  watch(path.join(ROOT, dir), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(safeBuild, 150);
  });
}
console.log('Watching content/ and src/ for changes…');
