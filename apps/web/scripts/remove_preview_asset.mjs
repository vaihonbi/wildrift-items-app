import { unlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const preview = join(root, 'dist', 'effect_highlights_preview.json');

try {
  await unlink(preview);
  console.log({ removed: preview });
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
