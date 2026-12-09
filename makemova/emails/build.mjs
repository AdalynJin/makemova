// Builds the product emails from one shell, matching Figma Week 11 "Team 6 · Product emails" (11777:60).
//
//   node --experimental-strip-types --no-warnings emails/build.mjs
//
// Writes, for each email in copy.mjs:
//   emails/<name>/<name>.html   table layout, 600px peach tray and white card, inline styles, one button
//   emails/<name>/<name>.txt    plain-text version (same copy, same order; button = label + link)
//   emails/<name>/subject.txt   subject line
// and supabase/functions/nudge/template.ts, so the nudge Edge Function sends the same email.
// Colours and sizes come from tokens.ts (`color`, `email`); images are served from public/email
// (made from Figma exports and Makemova assets/Email/crew-peek@2x.png).

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { emails, nudgeStages, signOff } from './copy.mjs';

const IMAGE_BASE = 'https://makemova.design/email';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const { color: c, email: e } = await import(join(root, 'tokens.ts'));

const px = (n) => `${n}px`;
const W = { regular: 400, medium: 500, bold: 700 };
const font = (t, weight) =>
  `font-family:${e.fontStack};font-size:${px(t.size)};line-height:${px(t.lineHeight)};font-weight:${weight};mso-line-height-rule:exactly;${t.tracking ? `letter-spacing:${px(t.tracking)};` : ''}`;
const text = (content, t, weight, color, cls = '', extra = '') =>
  `<div${cls ? ` class="${cls}"` : ''} style="margin:0;color:${color};${font(t, weight)}${extra}">${content}</div>`;
const table = (rows, attrs = '') =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${attrs}>${rows}</table>`;
// Wraps a block in a Go template condition (Supabase Auth emails).
const when = (cond, html) => (cond ? `{{ if ${cond} }}${html}{{ end }}` : html);
const gap = (h) => `<tr><td height="${h}" style="height:${px(h)};line-height:${px(h)};font-size:0;">&nbsp;</td></tr>`;
const row = (html, cls = '') => `<tr><td${cls ? ` class="${cls}"` : ''}>${html}</td></tr>`;
// Desktop and phone versions of a PNG; the phone one shows under the breakpoint (Gmail, Apple Mail, iOS).
const img = (file, w, h, alt) =>
  `<img src="${IMAGE_BASE}/${file}" width="${w}" height="${h}" alt="${alt}" style="display:block;width:100%;max-width:${px(w)};height:auto;border:0;">`;
const swap = (desk, phone) =>
  `<div class="mm-desk">${desk}</div><!--[if !mso]><!--><div class="mm-phone" style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${phone}</div><!--<![endif]-->`;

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
a { color:inherit; }
@media only screen and (max-width:${px(e.width + 2 * e.gutter)}) {
  .mm-canvas { padding:${px(e.canvasTopPhone)} ${px(e.gutter)} ${px(e.canvasBottomPhone)} !important; }
  .mm-container { width:100% !important; }
  .mm-tray { padding-left:${px(e.trayInsetPhone)} !important; padding-right:${px(e.trayInsetPhone)} !important; }
  .mm-tray-top { padding-top:${px(e.trayInsetPhone)} !important; }
  .mm-desk { display:none !important; }
  .mm-phone { display:block !important; max-height:none !important; overflow:visible !important; }
  .mm-pad { padding:0 ${px(e.cardPaddingPhone)} ${px(e.cardPaddingPhone + 10)} !important; }
  .mm-foot { padding-left:${px(e.footerSidePhone)} !important; padding-right:${px(e.footerSidePhone)} !important; }
  .mm-title { font-size:${px(e.titlePhone.size)} !important; line-height:${px(e.titlePhone.lineHeight)} !important; letter-spacing:${px(e.titlePhone.tracking)} !important; }
  .mm-body { font-size:${px(e.bodyPhone.size)} !important; line-height:${px(e.bodyPhone.lineHeight)} !important; }
  .mm-btn-table { width:100% !important; }
  .mm-btn-cell { text-align:center !important; }
  .mm-btn-cell a { display:block !important; }
}
</style>
</head>`;
}

function button({ label, url }) {
  const h = e.buttonPaddingY * 2 + e.button.lineHeight;
  const w = Math.round(label.length * e.button.size * 0.58 + 2 * e.buttonPaddingX);
  const labelStyle = `color:${c.ink};${font(e.button, W.bold)}`;
  // VML for Outlook on Windows, which ignores border-radius and padding on links.
  return `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${url}" style="height:${px(h)};v-text-anchor:middle;width:${px(w)};" arcsize="50%" stroke="f" fillcolor="${c.mateOrange}"><w:anchorlock/><center style="${labelStyle}">${label}</center></v:roundrect><![endif]--><!--[if !mso]><!--><table role="presentation" class="mm-btn-table" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td class="mm-btn-cell" bgcolor="${c.mateOrange}" style="background-color:${c.mateOrange};border-radius:${px(e.buttonRadius)};"><a href="${url}" target="_blank" style="display:inline-block;padding:${px(e.buttonPaddingY)} ${px(e.buttonPaddingX)};text-decoration:none;${labelStyle}">${label}</a></td></tr></table><!--<![endif]-->`;
}

/** How a project goes: numbers in the crew's colours, in order. */
function steps(items) {
  const colours = [
    [c.mateOrange, c.ink],
    [c.artiBlue, c.white],
    [c.versaPink, c.ink],
    [c.opusYellow, c.ink],
  ];
  const n = e.stepNumber;
  return table(
    items
      .map(
        (item, i) => `<tr><td style="padding:${px(e.stepPadding)} 0;">${table(
          `<tr><td width="${n}" valign="middle" style="width:${px(n)};padding:0 ${px(e.stepGap)} 0 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td width="${n}" height="${n}" align="center" valign="middle" bgcolor="${colours[i][0]}" style="width:${px(n)};height:${px(n)};background-color:${colours[i][0]};border-radius:${px(n / 2)};color:${colours[i][1]};${font(e.stepLabel, W.bold)}">${i + 1}</td></tr></table></td><td valign="middle">${text(item, e.step, W.regular, c.ink)}</td></tr>`,
        )}</td></tr>`,
      )
      .join(''),
  );
}

const panel = (rows) =>
  table(
    `<tr><td bgcolor="${c.chip}" style="background-color:${c.chip};border-radius:${px(e.panelRadius)};padding:${px(e.panelPadding)};">${rows
      .map((r) => text(r.label, e.label, W.medium, c.secondaryText) + text(r.value, e.value, W.regular, c.ink, '', `padding-top:${px(e.panelGap)};`))
      .join('')}</td></tr>`,
    ' style="border-collapse:separate;"',
  );

/** The title's key words on an Opus yellow marker stroke (a background PNG, so clients without it just show the words). */
const marker = (words) =>
  `<span style="background-image:url(${IMAGE_BASE}/marker@2x.png);background-repeat:no-repeat;background-position:0 ${e.marker.y}%;background-size:100% ${e.marker.height}%;padding:0 ${px(e.marker.x)};margin-left:-${px(e.marker.x)};">${words}</span>`;

function html(m) {
  const title = `<h1 class="mm-title" style="margin:0;color:${c.ink};${font(e.title, W.bold)}">${m.title}${m.highlight ? `<br>${marker(m.highlight)}` : ''}</h1>`;
  const body = (t) => text(t, e.body, W.regular, c.ink, 'mm-body');
  const blocks = [];
  if (m.steps) blocks.push(steps(m.steps));
  if (m.panel) blocks.push(panel(m.panel));
  blocks.push(table(row(button(m.button)) + gap(e.lineGap) + row(text(m.note, e.small, W.regular, c.secondaryText))));
  const content = table(
    row(title) +
      gap(e.titleGap) +
      row(body(m.hi)) +
      gap(e.lineGap) +
      row(body(m.line)) +
      gap(e.blockGap) +
      blocks.map((b) => row(b)).join(gap(e.blockGap)) +
      gap(e.signOffGap) +
      row(body(signOff.join('<br>'))),
  );

  const header = m.crew
    ? swap(img('header@2x.png', e.card, e.header, 'Makemova'), img('header-phone@2x.png', e.cardPhone, e.headerPhone, 'Makemova'))
    : swap(img('header-plain@2x.png', e.card, e.header, 'Makemova'), img('header-plain-phone@2x.png', e.cardPhone, e.headerPhone, 'Makemova'));
  const crew = m.crew
    ? `<tr><td style="padding:0;font-size:0;line-height:0;">${swap(img('crew-top@2x.png', e.card, e.crewTop, ''), img('crew-top-phone@2x.png', e.cardPhone, e.crewTopPhone, ''))}</td></tr>`
    : '';

  const linkStyle = `color:${c.secondaryText};text-decoration:underline;`;
  const links = (m.links ?? []).map((l) => `<a href="${l.url}" style="${linkStyle}">${l.label}</a>`).join(`<span style="display:inline-block;width:${px(e.linkGap)};"></span>`);
  const footer = table(row(text(m.why, e.small, W.regular, c.secondaryText)) + (links ? gap(e.footerGap) + row(text(links, e.small, W.regular, c.secondaryText)) : ''));

  return `${head(m.subject)}
<body style="margin:0;padding:0;background-color:${c.paper};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${m.preheader}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.paper}" style="background-color:${c.paper};">
<tr><td class="mm-canvas" align="center" style="padding:${px(e.canvasTop)} ${px(e.gutter)} ${px(e.canvasBottom)};">
<!--[if mso]><table role="presentation" width="${e.width}" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" class="mm-container" width="${e.width}" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;width:${px(e.width)};max-width:${px(e.width)};">
<tr><td class="mm-tray${m.crew ? '' : ' mm-tray-top'}" bgcolor="${c.selected}" style="background-color:${c.selected};border-radius:${px(e.trayRadius)};padding:${m.crew ? 0 : px(e.trayInset)} ${px(e.trayInset)} 0;">
${table(
  `${crew}
<tr><td bgcolor="${c.white}" style="background-color:${c.white};border-radius:${px(e.cardRadius)};">
${table(`<tr><td style="padding:0;font-size:0;line-height:0;">${header}</td></tr>
<tr><td class="mm-pad" style="padding:0 ${px(e.cardPadding)} ${px(e.cardPadding)};">${content}</td></tr>`)}
</td></tr>
<tr><td class="mm-foot" style="padding:${px(e.footerTop)} ${px(e.footerSide - e.trayInset)} ${px(e.footerBottom)};">${footer}</td></tr>`,
  ' style="border-collapse:separate;"',
)}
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
  const strip = (s) => s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '');
  const lines = ['Makemova', '', m.highlight ? `${m.title} ${m.highlight}` : m.title, '', m.hi, '', m.line, ''];
  if (m.steps) lines.push(...m.steps.map((t, i) => `${i + 1}. ${t}`), '');
  if (m.panel) lines.push(...m.panel.map((r) => `${r.label}: ${r.value}`), '');
  lines.push(`${m.button.label}:`, m.button.url, '', m.note, '', ...signOff, '', '--', m.why);
  for (const l of m.links ?? []) lines.push(`${l.label}: ${l.url}`);
  return lines.map(strip).join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}

for (const [name, m] of Object.entries(emails)) {
  const dir = join(here, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}.html`), html(m));
  writeFileSync(join(dir, `${name}.txt`), plain(m));
  writeFileSync(join(dir, 'subject.txt'), `${m.subject}\n`);
}

const nudge = emails.nudge;
mkdirSync(join(root, 'supabase/functions/nudge'), { recursive: true });
// The font stack repeats on every line of text, so the generated file names it once.
const short = (v) => JSON.stringify(v).replaceAll(e.fontStack, '[[font]]');
writeFileSync(
  join(root, 'supabase/functions/nudge/template.ts'),
  `// Generated by emails/build.mjs from emails/copy.mjs. Do not edit by hand.\n` +
    `const font = (s: string) => s.replaceAll('[[font]]', ${JSON.stringify(e.fontStack)});\n` +
    `export const stages = ${JSON.stringify(nudgeStages)} as const;\n` +
    `export type Stage = keyof typeof stages;\n` +
    `export const subject = ${JSON.stringify(nudge.subject)};\n` +
    `export const html = font(${short(html(nudge))});\n` +
    `export const text = ${JSON.stringify(plain(nudge))};\n`,
);

console.log(`Built ${Object.keys(emails).join(', ')} and supabase/functions/nudge/template.ts`);
