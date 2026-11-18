#!/usr/bin/env node
/**
 * Fails if code imports a package that package.json doesn't declare.
 *
 * Why: a package installed locally (or hoisted from another dependency) works on one
 * machine and breaks on the other dev's after `npm install`. Rules:
 * - Runtime imports in src/ must be in "dependencies".
 * - Type-only imports (`import type …`) may be in "dependencies" or "devDependencies".
 * - Config plugins listed in app.json must be in "dependencies".
 * - Every declared package must be installed in node_modules (catches "pulled but didn't
 *   run npm install" — the usual cause of "react-native-maps not found").
 * Run: `npm run check:deps` (part of `npm run check` and CI).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath, not URL.pathname: on Windows .pathname is "/C:/…" and breaks every path.
const root = fileURLToPath(new URL('..', import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const deps = new Set(Object.keys(pkg.dependencies ?? {}));
const devDeps = new Set(Object.keys(pkg.devDependencies ?? {}));
const builtins = new Set([...builtinModules, ...builtinModules.map((m) => `node:${m}`)]);

/** "@scope/name/sub" → "@scope/name", "name/sub" → "name". */
const packageName = (spec) => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);
const isLocal = (spec) => spec.startsWith('.') || spec.startsWith('/') || spec.startsWith('@/');

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name) && !name.endsWith('.d.ts')) yield path;
  }
}

// import x from 'a' | import type x from 'a' | export … from 'a' | import 'a' | require('a') | import('a')
const patterns = [
  /^\s*(import|export)\s+(type\s+)?[^'";]*?\sfrom\s+['"]([^'"]+)['"]/gm,
  /^\s*import\s+['"]([^'"]+)['"]/gm,
  /\b(?:require|import)\(\s*['"]([^'"]+)['"]\s*\)/g,
];

const problems = [];
for (const file of files(join(root, 'src'))) {
  const text = readFileSync(file, 'utf8');
  const found = [];
  for (const m of text.matchAll(patterns[0])) found.push({ spec: m[3], typeOnly: Boolean(m[2]) });
  for (const m of text.matchAll(patterns[1])) found.push({ spec: m[1], typeOnly: false });
  for (const m of text.matchAll(patterns[2])) found.push({ spec: m[1], typeOnly: false });
  for (const { spec, typeOnly } of found) {
    if (isLocal(spec) || builtins.has(spec)) continue;
    const name = packageName(spec);
    const where = relative(root, file);
    if (deps.has(name)) continue;
    if (typeOnly && devDeps.has(name)) continue;
    problems.push(
      devDeps.has(name)
        ? `${where}: "${name}" is imported at runtime but only in devDependencies`
        : `${where}: "${name}" is imported but missing from package.json`,
    );
  }
}

const appJson = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8'));
for (const plugin of appJson.expo?.plugins ?? []) {
  const name = packageName(Array.isArray(plugin) ? plugin[0] : plugin);
  if (!isLocal(name) && !deps.has(name)) problems.push(`app.json: plugin "${name}" is missing from dependencies`);
}

const notInstalled = [...deps, ...devDeps].filter(
  (name) => !statSync(join(root, 'node_modules', name, 'package.json'), { throwIfNoEntry: false }),
);
if (notInstalled.length) {
  problems.push(`not installed locally (run \`npm install\`): ${notInstalled.join(', ')}`);
}

if (problems.length) {
  console.error(`✖ ${problems.length} dependency problem(s):\n  ${[...new Set(problems)].join('\n  ')}`);
  console.error(
    'Fix: npx expo install <package> (or npm install <package>), then commit package.json + package-lock.json.',
  );
  process.exit(1);
}
console.log('✔ every imported package is declared in package.json');
