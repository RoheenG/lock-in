#!/usr/bin/env node
/**
 * Writes legal/terms.md and legal/privacy.md from src/i18n/locales/en.json (legalDocs.*),
 * the same text the app shows. Use them for legal review and the public web copy the App
 * Store / Play listing needs. Run: `npm run legal:export` after editing the text.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const docs = JSON.parse(readFileSync(join(root, 'src/i18n/locales/en.json'), 'utf8')).legalDocs;
const email = process.env.EXPO_PUBLIC_SUPPORT_EMAIL || '[support email — set before launch]';

// Section order: the keys after title/intro, in the order they appear in en.json.
function toMarkdown(doc) {
  const d = docs[doc];
  const sections = Object.keys(d).filter((k) => k !== 'title' && k !== 'intro');
  const lines = [
    `# ${d.title}`,
    '',
    `_${docs.updated}_`,
    '',
    '> Generated from `src/i18n/locales/en.json` by `npm run legal:export`. Edit the JSON, not this file.',
    '',
    d.intro,
    '',
  ];
  for (const k of sections) {
    lines.push(`## ${d[k].title}`, '', d[k].body.replace(/\n•/g, '\n\n-').replace(/^•/, '-'), '');
  }
  lines.push(docs.contactLine.replace('{{email}}', email), '');
  return lines.join('\n');
}

mkdirSync(join(root, 'legal'), { recursive: true });
for (const doc of ['terms', 'privacy']) {
  writeFileSync(join(root, 'legal', `${doc}.md`), toMarkdown(doc));
  console.log(`✔ legal/${doc}.md`);
}
