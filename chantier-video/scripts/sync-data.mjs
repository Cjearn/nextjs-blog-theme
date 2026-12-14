// Copie data/project-week-24.json vers src/data/ (données par défaut de Remotion).
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(root, 'src/data'), { recursive: true });
copyFileSync(join(root, 'data/project-week-24.json'), join(root, 'src/data/project-week-24.json'));
console.log('✓ src/data/project-week-24.json synchronisé');
