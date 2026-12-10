// Builds the product emails from one shell, matching Figma Week 11 "Team 6 · Product emails" (11777:60),
// Dec 10 single-card format.
//
//   node --experimental-strip-types --no-warnings emails/build.mjs
//
// Writes, for each email in copy.mjs:
//   emails/<name>/<name>.html   table layout, tinted canvas, one 600px white card, inline styles, one button
//   emails/<name>/<name>.txt    plain-text version (same copy, same order; button = label + link)
//   emails/<name>/subject.txt   subject line
// and supabase/functions/nudge/template.ts, so the nudge Edge Function sends the same email.
//
// The card's top (sticker peeking over the edge, wordmark header) and bottom (tonal crew pattern) are PNGs in
// public/email, composed from the Figma 2x exports of each email's peek sticker, header and pattern footer.
// They are served from the public `email` bucket in Supabase Storage, so emails don't depend on a site deploy.
// Colours and sizes come from tokens.ts (`color`, `email`).

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { emails, nudgeStages, signOff } from './copy.mjs';

export const IMAGE_BASE = 'https://gwaivxkjhpueewvgtdmt.supabase.co/storage/v1/object/public/email';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const { color: c, email: e } = await import(join(root, 'tokens.ts'));

/** Per crew member: canvas tint, button fill and label, panel fill. Plain is for account emails and the nudge. */
const crews = {
  mate: { canvas: c.selected, button: c.mateOrange, label: c.ink, panel: c.selected },
  versa: { canvas: c.critique, button: c.versaPink, label: c.ink, panel: c.critique },
  arti: { canvas: c.compare, button: c.artiBlue, label: c.white, panel: c.compare },
  opus: { canvas: c.guidance, button: c.opusYellow, label: c.ink, panel: c.guidance },
  plain: { canvas: c.paper, button: c.ink, label: c.white, panel: c.white },
};

const px = (n) => `${n}px`;
const W = { regular: 400, medium: 500, bold: 700 };
const font = (t, weight) =>
  `font-family:${e.fontStack};font-size:${px(t.size)};line-height:${px(t.lineHeight)};font-weight:${weight};mso-line-height-rule:exactly;${t.tracking ? `letter-spacing:${px(t.tracking)};` : ''}`;
const text = (content, t, weight, color, cls = '', extra = '') =>
  `<div${cls ? ` class="${cls}"` : ''} style="margin:0;color:${color};${font(t, weight)}${extra}">${content}</div>`;
const table = (rows, attrs = '') =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${attrs}>${rows}</table>`;
const gap = (h) => `<tr><td height="${h}" style="height:${px(h)};line-height:${px(h)};font-size:0;">&nbsp;</td></tr>`;
const row = (html, cls = '') => `<tr><td${cls ? ` class="${cls}"` : ''}>${html}</td></tr>`;
const img = (file, w, h, alt) =>
  `<img src="${IMAGE_BASE}/${file}" width="${w}" height="${h}" alt="${alt}" style="display:block;width:100%;max-width:${px(w)};height:auto;border:0;">`;
// Desktop and phone versions of a PNG; the phone one shows under the breakpoint (Gmail, Apple Mail, iOS).
const swap = (desk, phone) =>
  `<div class="mm-desk">${desk}</div><!--[if !mso]><!--><div class="mm-phone" style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${phone}</div><!--<![endif]-->`;
const edge = `border-left:${px(e.edge)} solid ${c.border};border-right:${px(e.edge)} solid ${c.border};`;
// "[[words|url]]" in a line becomes a bold underlined link (Password changed: "reset it now").
const inlineLinks = (s, color) =>
  s.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, words, url) => `<a href="${url}" style="color:${color};font-weight:${W.bold};text-decoration:underline;">${words}</a>`);

function head(subject, crew) {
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
  .mm-canvas { padding:${px((crew === 'plain' ? e.canvasTopPhone : e.canvasTopPhone - e.stickerHeadroomPhone))} ${px(e.gutter)} ${px(e.canvasBottomPhone)} !important; }
  .mm-container { width:100% !important; max-width:${px(e.widthPhone)} !important; }
  .mm-desk { display:none !important; }
  .mm-phone { display:block !important; max-height:none !important; overflow:visible !important; }
  .mm-pad { padding-left:${px(e.cardPaddingPhone)} !important; padding-right:${px(e.cardPaddingPhone)} !important; }
  .mm-title { font-size:${px(e.titlePhone.size)} !important; line-height:${px(e.titlePhone.lineHeight)} !important; letter-spacing:${px(e.titlePhone.tracking)} !important; }
  .mm-body { font-size:${px(e.bodyPhone.size)} !important; line-height:${px(e.bodyPhone.lineHeight)} !important; }
  .mm-btn-table { width:100% !important; }
  .mm-btn-cell { text-align:center !important; }
  .mm-btn-cell a { display:block !important; }
}
</style>
</head>`;
}

function button({ label, url }, k) {
  const h = e.buttonPaddingY * 2 + e.button.lineHeight;
  const w = Math.round(label.length * e.button.size * 0.58 + 2 * e.buttonPaddingX);
  const labelStyle = `color:${k.label};${font(e.button, W.bold)}`;
  // VML for Outlook on Windows, which ignores border-radius and padding on links.
  return `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${url}" style="height:${px(h)};v-text-anchor:middle;width:${px(w)};" arcsize="50%" stroke="f" fillcolor="${k.button}"><w:anchorlock/><center style="${labelStyle}">${label}</center></v:roundrect><![endif]--><!--[if !mso]><!--><table role="presentation" class="mm-btn-table" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td class="mm-btn-cell" bgcolor="${k.button}" style="background-color:${k.button};border-radius:${px(e.buttonRadius)};"><a href="${url}" target="_blank" style="display:inline-block;padding:${px(e.buttonPaddingY)} ${px(e.buttonPaddingX)};text-decoration:none;${labelStyle}">${label}</a></td></tr></table><!--<![endif]-->`;
}

/** How a project goes: numbered steps, numbers in the email's crew colour. */
function steps(items, k) {
  const n = e.stepNumber;
  return table(
    items
      .map(
        (item) => `<tr><td style="padding:${px(e.stepPadding)} 0;">${table(
          `<tr><td width="${n}" valign="middle" style="width:${px(n)};padding:0 ${px(e.stepGap)} 0 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td width="${n}" height="${n}" align="center" valign="middle" bgcolor="${k.button}" style="width:${px(n)};height:${px(n)};background-color:${k.button};border-radius:${px(n / 2)};color:${k.label};${font(e.stepLabel, W.bold)}">${items.indexOf(item) + 1}</td></tr></table></td><td valign="middle">${text(item, e.step, W.regular, c.ink)}</td></tr>`,
        )}</td></tr>`,
      )
      .join(''),
  );
}

const box = (inner, fill, pad) =>
  table(
    `<tr><td bgcolor="${fill}" style="background-color:${fill};border-radius:${px(e.panelRadius)};padding:${px(pad)};">${inner}</td></tr>`,
    ' style="border-collapse:separate;"',
  );

/** Panels: a note (label, strong line, divider, Next), the credits count, or a receipt. */
function panel(p, k) {
  if (p.kind === 'credits') {
    return box(
      table(
        `<tr><td valign="middle" style="padding-right:${px(e.creditGap)};white-space:nowrap;">${text(p.number, e.credit, W.bold, c.ink)}</td><td valign="middle" width="100%">${text(p.label, e.creditTitle, W.bold, c.ink)}${text(p.note, e.creditNote, W.regular, c.ink, '', `padding-top:${px(e.creditLineGap)};`)}</td></tr>`,
      ),
      k.panel,
      e.panelPaddingWide,
    );
  }
  if (p.kind === 'receipt') {
    const rows = p.rows
      .map(
        (r, i) =>
          `<tr><td width="${e.receiptLabel}" valign="top" style="width:${px(e.receiptLabel)};padding:${px(e.receiptRow)} ${px(e.receiptGap)} ${px(e.receiptRow)} 0;${i ? `border-top:${px(e.edge)} solid ${c.border};` : ''}">${text(r.label, e.receipt, W.medium, c.secondaryText)}</td><td valign="top" style="padding:${px(e.receiptRow)} 0;${i ? `border-top:${px(e.edge)} solid ${c.border};` : ''}">${text(r.value, e.receipt, W.medium, c.ink)}</td></tr>`,
      )
      .join('');
    return box(
      table(`<tr><td valign="middle">${text(p.item, e.creditTitle, W.bold, c.ink)}</td><td valign="middle" align="right" style="white-space:nowrap;padding-left:${px(e.receiptPriceGap)};">${text(p.price, e.price, W.bold, c.ink)}</td></tr>`) +
        `<div style="height:${px(e.receiptTotalGap)};line-height:${px(e.receiptTotalGap)};font-size:0;">&nbsp;</div>` +
        table(rows),
      k.panel,
      e.panelPaddingWide,
    );
  }
  const top = p.label
    ? text(p.label, e.label, W.medium, c.secondaryText) +
      text(p.strong, e.strong, W.bold, c.ink, '', `padding-top:${px(e.panelGap)};`) +
      `<div style="margin-top:${px(e.panelGap)};height:${px(e.edge)};line-height:${px(e.edge)};font-size:0;background-color:${c.border};">&nbsp;</div>` +
      `<div style="height:${px(e.panelNextTop)};line-height:${px(e.panelNextTop)};font-size:0;">&nbsp;</div>`
    : '';
  return box(
    top + text(p.next.label, e.label, W.medium, c.secondaryText) + text(p.next.value, e.value, W.regular, c.ink, '', `padding-top:${px(e.panelNextGap)};`),
    k.panel,
    e.panelPadding,
  );
}

/** The title's key words on an Opus yellow marker stroke (a background PNG, so clients without it just show the words). */
const marker = (words) =>
  `<span style="background-image:url(${IMAGE_BASE}/marker@2x.png);background-repeat:no-repeat;background-position:0 ${e.marker.y}%;background-size:100% ${e.marker.height}%;padding:0 ${px(e.marker.x)};margin-left:-${px(e.marker.x)};">${words}</span>`;

function html(m) {
  const k = crews[m.crew];
  const crew = m.crew !== 'plain';
  const title = `<h1 class="mm-title" style="margin:0;color:${c.ink};${font(e.title, W.bold)}">${m.title}${m.highlight ? `<br>${marker(m.highlight)}` : ''}</h1>`;
  const body = (t) => text(inlineLinks(t, c.ink), e.body, W.regular, c.ink, 'mm-body');
  const blocks = [];
  if (m.steps) blocks.push(steps(m.steps, k));
  if (m.panel) blocks.push(panel(m.panel, k));
  if (m.after) blocks.push(body(m.after));
  if (m.button) blocks.push(table(row(button(m.button, k)) + (m.note ? gap(e.lineGap) + row(text(m.note, e.small, W.regular, c.secondaryText)) : '')));
  const content = table(
    row(title) +
      gap(e.titleGap) +
      row(body(m.hi)) +
      gap(e.lineGap) +
      row(body(m.line)) +
      (blocks.length ? gap(e.blockGap) + blocks.map((b) => row(b)).join(gap(e.blockGap)) : '') +
      gap(e.signOffGap) +
      row(body(signOff.join('<br>'))),
  );

  const name = m.crew;
  const top = crew
    ? swap(img(`${name}-top@2x.png`, e.width, e.top, 'Makemova'), img(`${name}-top-phone@2x.png`, e.widthPhone, e.topPhone, 'Makemova'))
    : swap(img('plain-top@2x.png', e.width, e.topPlain, 'Makemova'), img('plain-top-phone@2x.png', e.widthPhone, e.topPlainPhone, 'Makemova'));
  const bottom = swap(img(`${name}-bottom@2x.png`, e.width, e.bottom, ''), img(`${name}-bottom-phone@2x.png`, e.widthPhone, e.bottomPhone, ''));

  const linkStyle = `color:${c.secondaryText};text-decoration:underline;`;
  const links = (m.links ?? [])
    .map((l) => `<a href="${l.url}" style="${linkStyle}">${l.label}</a>`)
    .join(`<span style="padding:0 ${px(e.linkGap)};">·</span>`);
  const footer = table(row(text(m.why, e.small, W.regular, c.secondaryText)) + (links ? gap(e.footerGap) + row(text(links, e.small, W.regular, c.secondaryText)) : ''));
  const canvasTop = crew ? e.canvasTop - e.stickerHeadroom : e.canvasTop;

  return `${head(m.subject, m.crew)}
<body style="margin:0;padding:0;background-color:${k.canvas};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${m.preheader}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${k.canvas}" style="background-color:${k.canvas};">
<tr><td class="mm-canvas" align="center" style="padding:${px(canvasTop)} ${px(e.gutter)} ${px(e.canvasBottom)};">
<!--[if mso]><table role="presentation" width="${e.width}" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" class="mm-container" width="${e.width}" cellpadding="0" cellspacing="0" border="0" style="width:${px(e.width)};max-width:${px(e.width)};">
<tr><td style="padding:0;font-size:0;line-height:0;">${top}</td></tr>
<tr><td class="mm-pad" bgcolor="${c.white}" style="background-color:${c.white};${edge}padding:0 ${px(e.cardPadding)} ${px(e.contentBottom)};">${content}</td></tr>
<tr><td class="mm-pad" bgcolor="${c.white}" style="background-color:${c.white};${edge}padding:${px(e.footerPadding)} ${px(e.cardPadding)};">${footer}</td></tr>
<tr><td style="padding:0;font-size:0;line-height:0;">${bottom}</td></tr>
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
  const strip = (s) =>
    s
      .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '$1 ($2)')
      .replace(/<br>/g, '\n')
      .replace(/<[^>]+>/g, '');
  const lines = ['Makemova', '', m.highlight ? `${m.title} ${m.highlight}` : m.title, '', m.hi, '', m.line, ''];
  if (m.steps) lines.push(...m.steps.map((t, i) => `${i + 1}. ${t}`), '');
  const p = m.panel;
  if (p?.kind === 'note') {
    if (p.label) lines.push(p.label, p.strong, '');
    lines.push(`${p.next.label}: ${p.next.value}`, '');
  }
  if (p?.kind === 'credits') lines.push(`${p.number} ${p.label}. ${p.note}`, '');
  if (p?.kind === 'receipt') lines.push(`${p.item}: ${p.price}`, ...p.rows.map((r) => `${r.label}: ${r.value}`), '');
  if (m.after) lines.push(m.after, '');
  if (m.button) lines.push(`${m.button.label}:`, m.button.url, '');
  if (m.note) lines.push(m.note, '');
  lines.push(...signOff, '', '--', m.why);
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
