// Nudge Edge Function: emails one reminder, once per project, when a project has been quiet for 3 days.
//
// Who calls it
//   pg_cron, once a day (migration 20261201000002), with the x-nudge-token header from Vault.
//   An email's "Turn off reminders" link and one-click unsubscribe: GET or POST ?unsubscribe=<token>.
//
// Secrets (Supabase dashboard → Edge Functions → Secrets; never in the app or the repo)
//   RESEND_API_KEY  Resend API key. Without it the function sends nothing.
//   EMAIL_FROM      Sender, e.g. "Makemova <hello@your-domain.com>" on a domain verified in Resend.
//   APP_URL         Optional. Defaults to https://makemova.design.
// Supabase provides SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
//
// POST body (optional): { "dryRun": true } lists who would get a nudge without sending.
// The email itself is generated from emails/copy.mjs into ./template.ts by emails/build.mjs.

import { createClient } from 'npm:@supabase/supabase-js@2.119.0';

import { html, type Stage, stages, subject, text } from './template.ts';

const APP_URL = (Deno.env.get('APP_URL') ?? 'https://makemova.design').replace(/\/$/, '');
const FUNCTION_URL = `${Deno.env.get('SUPABASE_URL')}/functions/v1/nudge`;

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

type Due = { project_id: string; email: string; display_name: string | null; title: string; stage: Stage; nudge_token: string };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const escapeHtml = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

function fill(template: string, values: Record<string, string>, escape: boolean) {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) =>
    key in values ? (escape ? escapeHtml(values[key]) : values[key]) : match,
  );
}

async function unsubscribe(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return new Response('That link is not valid.', { status: 400 });
  const { error } = await admin.rpc('turn_off_nudges', { token });
  if (error) return new Response('Something went wrong. Try the link again later.', { status: 500 });
  // Supabase serves function responses as plain text in the browser, so keep this a sentence.
  return new Response('Reminders are off. Makemova will not email you about quiet projects again.', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

async function send(due: Due, apiKey: string, from: string) {
  const unsubscribeUrl = `${FUNCTION_URL}?unsubscribe=${due.nudge_token}`;
  const values = {
    name: due.display_name?.trim() || 'there',
    project: due.title,
    stage: due.stage,
    step: stages[due.stage].step,
    lead: stages[due.stage].lead,
    preheader: stages[due.stage].preheader,
    next: stages[due.stage].next,
    url: `${APP_URL}/projects/${due.project_id}`,
    unsubscribe: unsubscribeUrl,
  };
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      // One nudge per project, even if the cron call is retried.
      'Idempotency-Key': `nudge-${due.project_id}`,
    },
    body: JSON.stringify({
      from,
      to: [due.email],
      subject: fill(subject, values, false),
      html: fill(html, values, true),
      text: fill(text, values, false),
      headers: {
        'List-Unsubscribe': `<${unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
      tags: [{ name: 'email', value: 'nudge' }],
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const { error } = await admin.from('projects').update({ nudged_at: new Date().toISOString() }).eq('id', due.project_id);
  if (error) throw new Error(`Sent, but could not mark the project: ${error.message}`);
}

Deno.serve(async (req) => {
  const token = new URL(req.url).searchParams.get('unsubscribe');
  if (token && (req.method === 'GET' || req.method === 'POST')) return unsubscribe(token);
  if (req.method !== 'POST') return json(405, { error: 'Use POST.' });

  const { data: ok } = await admin.rpc('nudge_cron_token_ok', { token: req.headers.get('x-nudge-token') ?? '' });
  if (!ok) return json(401, { error: 'Not allowed.' });

  const body = await req.json().catch(() => ({}));
  const { data, error } = await admin.rpc('due_nudges');
  if (error) return json(500, { error: error.message });
  const due = (data ?? []) as Due[];

  const apiKey = Deno.env.get('RESEND_API_KEY');
  const from = Deno.env.get('EMAIL_FROM');
  if (body?.dryRun || !apiKey || !from) {
    return json(200, {
      sent: 0,
      due: due.length,
      note: apiKey && from ? 'Dry run, nothing sent.' : 'RESEND_API_KEY or EMAIL_FROM is not set, nothing sent.',
      projects: due.map((d) => ({ project: d.project_id, stage: d.stage })),
    });
  }

  let sent = 0;
  const failed: string[] = [];
  for (const d of due) {
    try {
      await send(d, apiKey, from);
      sent += 1;
    } catch (e) {
      failed.push(`${d.project_id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  if (failed.length) console.error('nudge failures', failed);
  return json(200, { sent, failed: failed.length });
});
