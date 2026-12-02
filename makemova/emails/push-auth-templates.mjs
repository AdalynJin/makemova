// Puts the welcome, invite and reset emails into Supabase Auth and sets the sign-in redirect URLs.
//
//   SUPABASE_ACCESS_TOKEN=sbp_... node emails/push-auth-templates.mjs
//
// With RESEND_API_KEY and EMAIL_FROM also set, it first turns on Resend as Supabase Auth's SMTP,
// and gives the nudge Edge Function the same two values as secrets.
// Supabase only lets you change email templates once custom SMTP is on.
//
//   EMAIL_FROM='Makemova <hello@makemova.design>'   (a domain verified in Resend)
//
// The token is a Supabase personal access token (supabase.com/dashboard/account/tokens). Keep it in your
// terminal only: never commit it or paste it into the app. Run emails/build.mjs first.
// Same result by hand: Supabase → Authentication → Emails → Templates, paste each .html and subject.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_REF = 'gwaivxkjhpueewvgtdmt';
const SITE_URL = 'https://makemova.expo.app';
// Where Auth email links may land: the live site, local web dev, and the app's own scheme.
const REDIRECT_URLS = [`${SITE_URL}/**`, 'http://localhost:8081/**', 'makemova://**'];

const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error('Set SUPABASE_ACCESS_TOKEN first (Supabase → Account → Access tokens).');
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const read = (name, file) => readFileSync(join(here, name, file), 'utf8');
const subject = (name) => read(name, 'subject.txt').trim();

const resendKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM?.match(/^\s*(.*?)\s*<(.+)>\s*$/);
if (resendKey && !from) {
  console.error('EMAIL_FROM must look like: Makemova <hello@makemova.design>');
  process.exit(1);
}
const smtp = resendKey
  ? {
      external_email_enabled: true,
      smtp_host: 'smtp.resend.com',
      smtp_port: '465',
      smtp_user: 'resend',
      smtp_pass: resendKey,
      smtp_admin_email: from[2],
      smtp_sender_name: from[1] || 'Makemova',
      rate_limit_email_sent: 100, // emails per hour
    }
  : {};

const body = {
  ...smtp,
  site_url: SITE_URL,
  uri_allow_list: REDIRECT_URLS.join(','),
  mailer_subjects_confirmation: subject('welcome'),
  mailer_templates_confirmation_content: read('welcome', 'welcome.html'),
  mailer_subjects_invite: subject('invite'),
  mailer_templates_invite_content: read('invite', 'invite.html'),
  mailer_subjects_recovery: subject('reset'),
  mailer_templates_recovery_content: read('reset', 'reset.html'),
};

const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth`, {
  method: 'PATCH',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
if (!res.ok) {
  console.error(`Supabase said ${res.status}: ${await res.text()}`);
  process.exit(1);
}
// The nudge Edge Function sends through the Resend API with the same key and sender.
if (resendKey) {
  const secrets = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/secrets`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([
      { name: 'RESEND_API_KEY', value: resendKey },
      { name: 'EMAIL_FROM', value: process.env.EMAIL_FROM.trim() },
    ]),
  });
  if (!secrets.ok) {
    console.error(`Auth is set, but the nudge secrets failed. Supabase said ${secrets.status}: ${await secrets.text()}`);
    process.exit(1);
  }
}

console.log(
  `Done: ${resendKey ? 'Resend SMTP, nudge secrets, ' : ''}welcome (Confirm signup), invite and reset templates, site URL and redirect URLs are set.`,
);
