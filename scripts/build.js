// Build = produce exactly the files the web server should serve, in one folder.
//
// This project has no bundler, so "building" is just copying the public files
// into dist/. Tests, docs, the prototype, node_modules and config files stay
// out of the deployed site.
import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';

const OUT = 'dist';
const FILES = ['index.html', 'favicon.svg'];
const DIRS = ['src'];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
for (const f of FILES) await cp(f, join(OUT, f));
for (const d of DIRS) await cp(d, join(OUT, d), { recursive: true });

// Print a short summary so you can see what will be deployed.
let count = 0;
let bytes = 0;
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) await walk(p);
    else {
      count++;
      bytes += (await stat(p)).size;
    }
  }
}
await walk(OUT);
console.log(`Built ${OUT}/: ${count} files, ${(bytes / 1024).toFixed(0)} KB`);
