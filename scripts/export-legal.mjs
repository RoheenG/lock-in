#!/usr/bin/env node
/**
 * Exports the Terms of Use + Privacy Policy from the app's text (src/i18n/locales/*.json,
 * `legalDocs.*`) — the exact wording the app shows — so the public copies never drift:
 *
 *   legal/terms.md, legal/privacy.md         English Markdown (for legal review)
 *   legal/fr/terms.md, legal/fr/privacy.md   French Markdown
 *   legal/site/                              static website (EN + FR) for the public Privacy
 *                                            Policy URL the App Store / Play listing needs (L3).
 *                                            Upload the folder to any static host as is.
 *
 * Run `npm run legal:export` after editing the text.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const email = process.env.EXPO_PUBLIC_SUPPORT_EMAIL || 'studdleapp+support@gmail.com';
const DOCS = ['terms', 'privacy'];
const LANGS = {
  en: { docs: load('en'), mdDir: 'legal', other: 'fr', switchLabel: 'Français', home: 'Studdle' },
  fr: { docs: load('fr'), mdDir: 'legal/fr', other: 'en', switchLabel: 'English', home: 'Studdle' },
};

function load(lang) {
  return JSON.parse(readFileSync(join(root, `src/i18n/locales/${lang}.json`), 'utf8')).legalDocs;
}

/** Section keys after title/intro, in the order they appear in the JSON. */
function sections(d) {
  return Object.keys(d).filter((k) => k !== 'title' && k !== 'intro');
}

function toMarkdown(docs, doc, lang) {
  const d = docs[doc];
  const lines = [
    `# ${d.title}`,
    '',
    `_${docs.updated}_`,
    '',
    `> Generated from \`src/i18n/locales/${lang}.json\` by \`npm run legal:export\`. Edit the JSON, not this file.`,
    '',
    d.intro,
    '',
  ];
  for (const k of sections(d)) {
    lines.push(`## ${d[k].title}`, '', d[k].body.replace(/\n•/g, '\n\n-').replace(/^•/, '-'), '');
  }
  lines.push(docs.contactLine.replace('{{email}}', email), '');
  return lines.join('\n');
}

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A section body → HTML: "•" lines become a list, other lines paragraphs. */
function bodyToHtml(body) {
  const out = [];
  let list = [];
  const flush = () => {
    if (list.length) out.push(`<ul>${list.map((li) => `<li>${escape(li)}</li>`).join('')}</ul>`);
    list = [];
  };
  for (const raw of body.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('•')) list.push(line.replace(/^•\s*/, ''));
    else {
      flush();
      out.push(`<p>${escape(line)}</p>`);
    }
  }
  flush();
  return out.join('\n');
}

const STYLE = `
:root{--bg:#FFF7F2;--surface:#FFFFFF;--text:#2E2640;--muted:#6E6680;--accent:#6F57D6;--border:#EDE6F2}
@media (prefers-color-scheme:dark){:root{--bg:#1C1828;--surface:#272237;--text:#F3EEFF;--muted:#B4AACB;--accent:#C4B6FF;--border:#3B3452}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:24px 16px 64px}
header{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:8px}
a{color:var(--accent)}h1{font-size:30px;line-height:1.2;margin:16px 0 4px}h2{font-size:19px;margin:28px 0 6px}
.muted{color:var(--muted)}section{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:4px 20px;margin:12px 0}
ul{padding-left:20px}nav a{margin-right:16px}`;

function page(lang, doc) {
  const { docs, other, switchLabel, home } = LANGS[lang];
  const d = docs[doc];
  const otherDoc = DOCS.find((x) => x !== doc);
  const body = sections(d)
    .map((k) => `<section><h2>${escape(d[k].title)}</h2>\n${bodyToHtml(d[k].body)}</section>`)
    .join('\n');
  const contact = escape(docs.contactLine.replace('{{email}}', email)).replace(
    escape(email),
    `<a href="mailto:${escape(email)}">${escape(email)}</a>`,
  );
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(d.title)} · ${home}</title>
<style>${STYLE}</style>
</head>
<body><main>
<header><strong>${home}</strong><a href="../${other}/${doc}.html" hreflang="${other}">${switchLabel}</a></header>
<nav><a href="${otherDoc}.html">${escape(docs[otherDoc].title)}</a></nav>
<h1>${escape(d.title)}</h1>
<p class="muted">${escape(docs.updated)}</p>
<p>${escape(d.intro)}</p>
${body}
<p class="muted">${contact}</p>
</main></body>
</html>
`;
}

function indexPage() {
  const link = (lang, doc) => `<a href="${lang}/${doc}.html">${escape(LANGS[lang].docs[doc].title)}</a>`;
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Studdle · Legal</title><style>${STYLE}</style></head>
<body><main>
<h1>Studdle</h1>
<section><h2>English</h2><p>${link('en', 'privacy')}<br>${link('en', 'terms')}</p></section>
<section><h2>Français</h2><p>${link('fr', 'privacy')}<br>${link('fr', 'terms')}</p></section>
</main></body>
</html>
`;
}

for (const [lang, { docs, mdDir }] of Object.entries(LANGS)) {
  mkdirSync(join(root, mdDir), { recursive: true });
  mkdirSync(join(root, 'legal/site', lang), { recursive: true });
  for (const doc of DOCS) {
    writeFileSync(join(root, mdDir, `${doc}.md`), toMarkdown(docs, doc, lang));
    writeFileSync(join(root, 'legal/site', lang, `${doc}.html`), page(lang, doc));
    console.log(`✔ ${mdDir}/${doc}.md  ✔ legal/site/${lang}/${doc}.html`);
  }
}
writeFileSync(join(root, 'legal/site/index.html'), indexPage());
console.log('✔ legal/site/index.html');
