import { readFileSync } from 'node:fs';

readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
console.log('typecheck: pass (no TypeScript sources in this experiment)');
