// Puts the welcome, invite, reset and password changed emails into Supabase Auth and sets the sign-in redirect URLs.
//
//   SUPABASE_ACCESS_TOKEN=sbp_... node emails/push-auth-templates.mjs
//
// The token is a Supabase personal access token (supabase.com/dashboard/account/tokens). Keep it in your
// terminal only: never commit it or paste it into the app. Run emails/build.mjs first.
// Same result by hand: Supabase → Authentication → Emails → Templates, paste each .html and subject.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_REF = 'gwaivxkjhpueewvgtdmt';
const SITE_URL = 'https://makemova.design';
// Where Auth email links may land: the live site, local web dev, and the app's own scheme.
const REDIRECT_URLS = [
  `${SITE_URL}/**`,
  'https://www.makemova.design/**',
  'https://makemova.expo.app/**',
  'http://localhost:8081/**',
  'makemova://**',
];

const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error('Set SUPABASE_ACCESS_TOKEN first (Supabase → Account → Access tokens).');
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const read = (name, file) => readFileSync(join(here, name, file), 'utf8');
const subject = (name) => read(name, 'subject.txt').trim();

const body = {
  site_url: SITE_URL,
  uri_allow_list: REDIRECT_URLS.join(','),
  mailer_subjects_confirmation: subject('welcome'),
  mailer_templates_confirmation_content: read('welcome', 'welcome.html'),
  mailer_subjects_invite: subject('invite'),
  mailer_templates_invite_content: read('invite', 'invite.html'),
  mailer_subjects_recovery: subject('reset'),
  mailer_templates_recovery_content: read('reset', 'reset.html'),
  // Security notification. Its template is set here; whether it sends stays as the dashboard has it
  // (Figma marks it Planned), unless EMAIL_PASSWORD_CHANGED=on.
  mailer_subjects_password_changed_notification: subject('changed'),
  mailer_templates_password_changed_notification_content: read('changed', 'changed.html'),
  ...(process.env.EMAIL_PASSWORD_CHANGED === 'on' ? { mailer_notifications_password_changed_enabled: true } : {}),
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
console.log('Done: welcome (Confirm signup), invite, reset and password changed templates, site URL and redirect URLs are set.');
