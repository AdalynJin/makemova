// Builds the product emails from one shell, matching Figma Week 11 "Team 6 · Product emails" (11777:60).
//
//   node --experimental-strip-types --no-warnings emails/build.mjs
//
// Writes, for each email in copy.mjs:
//   emails/<name>/<name>.html   table layout, 600px, inline styles, system fonts, one button
//   emails/<name>/<name>.txt    plain-text version (same copy, same order; button = label + link)
//   emails/<name>/subject.txt   subject line
// and supabase/functions/nudge/template.ts, so the nudge Edge Function sends the same email.
// Colours and sizes come from tokens.ts (`color`, `email`); images are served from public/email.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { emails, nudgeStages, stageNames, tagline } from './copy.mjs';

const IMAGE_BASE = 'https://makemova.design/email';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const { color: c, email: e } = await import(join(root, 'tokens.ts'));

const px = (n) => `${n}px`;
const W = { regular: 400, medium: 500, semibold: 600, bold: 700 };
const font = (t, weight) =>
  `font-family:${e.fontStack};font-size:${px(t.size)};line-height:${px(t.lineHeight)};font-weight:${weight};mso-line-height-rule:exactly;`;
const text = (content, t, weight, color, extra = '') =>
  `<div style="margin:0;color:${color};${font(t, weight)}${extra}">${content}</div>`;
// A vertical stack of blocks with a fixed gap, as Figma auto layout.
const stack = (blocks, gap) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${blocks
    .map((b, i) => `<tr><td style="padding:${i ? px(gap) : '0'} 0 0;">${b}</td></tr>`)
    .join('')}</table>`;
// Wraps a block in a Go template condition (Supabase Auth emails).
const when = (cond, html) => (cond ? `{{ if ${cond} }}${html}{{ end }}` : html);

function head(subject) {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${subject}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>
:root { color-scheme: light only; supported-color-schemes: light only; }
body { margin:0; padding:0; width:100% !important; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
table { border-collapse:collapse; mso-table-lspace:0; mso-table-rspace:0; }
img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; display:block; }
@media only screen and (max-width:${px(e.width + 2 * e.gutter)}) {
  .mm-container { width:100% !important; }
  .mm-pad { padding:${px(e.cardPaddingPhone)} !important; }
  .mm-headline { font-size:${px(e.headlinePhone.size)} !important; line-height:${px(e.headlinePhone.lineHeight)} !important; }
  .mm-btn-table { width:100% !important; }
  .mm-btn-cell { text-align:center !important; }
  .mm-btn-cell a { display:block !important; }
}
</style>
</head>`;
}

function button({ label, url }) {
  const h = e.buttonPaddingY * 2 + e.button.lineHeight;
  const w = Math.round(label.length * e.button.size * 0.56 + 2 * e.buttonPaddingX);
  const labelStyle = `color:${c.white};${font(e.button, W.semibold)}`;
  // VML for Outlook on Windows, which ignores border-radius and padding on links.
  return `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${url}" style="height:${px(h)};v-text-anchor:middle;width:${px(w)};" arcsize="50%" stroke="f" fillcolor="${c.ink}"><w:anchorlock/><center style="${labelStyle}">${label}</center></v:roundrect><![endif]--><!--[if !mso]><!--><table role="presentation" class="mm-btn-table" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td class="mm-btn-cell" bgcolor="${c.ink}" style="background-color:${c.ink};border-radius:${px(e.buttonRadius)};"><a href="${url}" target="_blank" style="display:inline-block;padding:${px(e.buttonPaddingY)} ${px(e.buttonPaddingX)};text-decoration:none;${labelStyle}">${label}</a></td></tr></table><!--<![endif]-->`;
}

const panel = (rows, gap = e.panelGap) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${c.paper}" style="background-color:${c.paper};border-radius:${px(e.panelRadius)};padding:${px(e.panelPadding)};">${stack(rows, gap)}</td></tr></table>`;

const field = (label, value) =>
  text(label, e.label, W.medium, c.secondaryText) + text(value, e.value, W.semibold, c.ink, `padding-top:${px(e.labelGap)};`);

function steps({ title, items }) {
  const row = ([name, note], i) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
<td width="${e.stepNumber}" valign="top" style="width:${px(e.stepNumber)};padding:0 ${px(e.stepGap)} 0 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td width="${e.stepNumber - 2}" height="${e.stepNumber - 2}" align="center" bgcolor="${c.white}" style="width:${px(e.stepNumber - 2)};height:${px(e.stepNumber - 2)};background-color:${c.white};border:1px solid ${c.border};border-radius:${px(e.buttonRadius)};color:${c.ink};${font(e.label, W.semibold)}">${i + 1}</td></tr></table></td>
<td valign="top">${text(name, e.value, W.semibold, c.ink)}${text(note, e.stepNote, W.regular, c.secondaryText, `padding-top:${px(e.labelGap)};`)}</td>
</tr></table>`;
  return panel([text(title, e.label, W.medium, c.secondaryText), ...items.map(row)]);
}

/** Brief / Make / Revise / Reflect pills, as the nudge's project panel. */
function stageRow(current) {
  const at = stageNames.indexOf(current);
  const pill = (name, i) => {
    const done = i < at;
    const now = i === at;
    const bg = now ? c.selected : done ? c.white : '';
    const border = now ? `1px solid ${c.selected}` : `1px solid ${c.border}`;
    const dot = now
      ? `<span style="display:inline-block;width:${px(e.dot)};height:${px(e.dot)};border-radius:${px(e.dot)};background-color:${c.mateOrange};vertical-align:middle;margin-right:${px(e.dotGap)};"></span>`
      : '';
    const label = done ? `${name} ✓` : name;
    return `<td style="padding:0 ${px(e.pillGap)} 0 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td ${bg ? `bgcolor="${bg}" ` : ''}style="${bg ? `background-color:${bg};` : ''}border:${border};border-radius:${px(e.buttonRadius)};padding:${px(e.pillPaddingY)} ${px(e.pillPaddingX)};white-space:nowrap;color:${now ? c.ink : c.secondaryText};${font(e.label, now ? W.semibold : W.medium)}">${dot}<span style="vertical-align:middle;">${label}</span></td></tr></table></td>`;
  };
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${stageNames.map(pill).join('')}</tr></table>`;
}

function html(m, stage) {
  const accent = c[m.accent];
  const blocks = [];
  if (m.mate)
    blocks.push(`<img src="${IMAGE_BASE}/mate@2x.png" width="${e.mate.width}" height="${e.mate.height}" alt="" style="width:${px(e.mate.width)};height:${px(e.mate.height)};">`);
  blocks.push(
    text(m.eyebrow, e.eyebrow, W.medium, c.secondaryText) +
      `<h1 class="mm-headline" style="margin:${px(e.headingGap)} 0 0;color:${c.ink};${font(e.headline, W.bold)}">${m.headline}</h1>`,
  );
  blocks.push(stack(m.body.map((b) => text(b, e.body, W.regular, c.ink)), e.bodyGap));
  if (m.steps) blocks.push(steps(m.steps));
  if (m.panel) blocks.push(panel(m.panel.map((r) => when(r.when, field(r.label, r.value)))));
  if (m.project) blocks.push(panel([field('Project', '{{project}}'), stage ? stageRow(stage) : '{{stagerow}}', field('Next step', '{{next}}')], e.gap - 8));
  blocks.push(button(m.button));
  blocks.push(stack(m.notes.map((n) => text(n, e.small, W.regular, c.secondaryText)), e.footerGap));

  const linkStyle = `color:${c.secondaryText};text-decoration:underline;`;
  const links = (m.links ?? [])
    .map((l) => `<a href="${l.url}" style="${linkStyle}">${l.label}</a>`)
    .join(`<span style="display:inline-block;width:${px(e.linkGap)};"></span>`);

  return `${head(m.subject)}
<body style="margin:0;padding:0;background-color:${c.paper};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${m.preheader}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.paper}" style="background-color:${c.paper};">
<tr><td align="center" style="padding:${px(e.canvasTop)} ${px(e.gutter)} ${px(e.canvasBottom)};">
<!--[if mso]><table role="presentation" width="${e.width}" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" class="mm-container" width="${e.width}" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;width:${px(e.width)};max-width:${px(e.width)};">
<tr><td style="padding:0 0 ${px(e.headerGap)};"><img src="${IMAGE_BASE}/wordmark@2x.png" width="${e.wordmark.width}" height="${e.wordmark.height}" alt="Makemova" style="width:${px(e.wordmark.width)};height:${px(e.wordmark.height)};color:${c.ink};${font(e.value, W.bold)}"></td></tr>
<tr><td bgcolor="${c.white}" style="background-color:${c.white};border:1px solid ${c.border};border-radius:${px(e.cardRadius)};overflow:hidden;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td height="${e.accent}" bgcolor="${accent}" style="height:${px(e.accent)};line-height:${px(e.accent)};font-size:${px(e.accent)};background-color:${accent};border-radius:${px(e.cardRadius)} ${px(e.cardRadius)} 0 0;">&#8202;</td></tr>
<tr><td class="mm-pad" style="padding:${px(e.cardPadding)};">
${stack(blocks, e.gap)}
</td></tr>
<tr><td style="padding:0;font-size:0;line-height:0;"><img src="${IMAGE_BASE}/crew-band@2x.png" width="${e.band.width}" height="${e.band.height}" alt="" style="width:100%;max-width:${px(e.band.width)};height:auto;border-radius:0 0 ${px(e.cardRadius - 1)} ${px(e.cardRadius - 1)};"></td></tr>
</table>
</td></tr>
<tr><td style="padding:${px(e.footerTop)} ${px(e.footerSide)} 0;">
${stack([text(tagline, e.small, W.semibold, c.ink), text(m.why, e.small, W.regular, c.secondaryText), ...(links ? [text(links, e.small, W.regular, c.secondaryText)] : [])], e.footerGap)}
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
`;
}

// Plain text: Go template conditions stay (Supabase fills them); tags and links are spelled out.
function plain(m) {
  const strip = (s) => s.replace(/<[^>]+>/g, '');
  const lines = ['Makemova', '', m.eyebrow, m.headline, '', ...m.body.flatMap((b) => [b, ''])];
  if (m.steps) lines.push(m.steps.title, ...m.steps.items.map(([n, t], i) => `${i + 1}. ${n}: ${t}`), '');
  if (m.panel) lines.push(...m.panel.map((r) => when(r.when, `${r.label}: ${r.value}\n`)).join('').split('\n'));
  if (m.project) lines.push('Project: {{project}}', 'Stage: {{stage}}', 'Next step: {{next}}', '');
  lines.push(`${m.button.label}:`, m.button.url, '', ...m.notes, '', '--', tagline, m.why);
  for (const l of m.links ?? []) lines.push(`${l.label}: ${l.url}`);
  return lines.map(strip).join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}

for (const [name, m] of Object.entries(emails)) {
  const dir = join(here, name);
  mkdirSync(dir, { recursive: true });
  // The nudge preview shows the Revise stage; the function picks the stage per project.
  writeFileSync(join(dir, `${name}.html`), html(m, 'Revise'));
  writeFileSync(join(dir, `${name}.txt`), plain(m));
  writeFileSync(join(dir, 'subject.txt'), `${m.subject}\n`);
}

const nudge = emails.nudge;
// The function fills {{stagerow}} with the pills for the project's stage (raw HTML from here, not user text).
const stageRows = Object.fromEntries(Object.keys(nudgeStages).map((s) => [s, stageRow(s)]));
mkdirSync(join(root, 'supabase/functions/nudge'), { recursive: true });
// The font stack repeats on every line of text, so the generated file names it once.
const short = (v) => JSON.stringify(v).replaceAll(e.fontStack, '[[font]]');
writeFileSync(
  join(root, 'supabase/functions/nudge/template.ts'),
  `// Generated by emails/build.mjs from emails/copy.mjs. Do not edit by hand.\n` +
    `const font = (s: string) => s.replaceAll('[[font]]', ${JSON.stringify(e.fontStack)});\n` +
    `export const stages = ${JSON.stringify(nudgeStages)} as const;\n` +
    `export type Stage = keyof typeof stages;\n` +
    `const rows: Record<Stage, string> = ${short(stageRows)};\n` +
    `export const stageRows = Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, font(v)])) as Record<Stage, string>;\n` +
    `export const subject = ${JSON.stringify(nudge.subject)};\n` +
    `export const html = font(${short(html(nudge, null))});\n` +
    `export const text = ${JSON.stringify(plain(nudge))};\n`,
);

console.log(`Built ${Object.keys(emails).join(', ')} and supabase/functions/nudge/template.ts`);
