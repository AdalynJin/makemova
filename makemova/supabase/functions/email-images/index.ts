// email-images Edge Function: copies the product emails' images from the repo into the public `email` bucket,
// where the emails load them (emails/build.mjs IMAGE_BASE). Run it after changing anything in public/email.
//
//   POST /functions/v1/email-images?ref=<commit sha or main>   (with the project's anon key as Bearer)
//
// It only ever copies the fixed file list below from github.com/AdalynJin/makemova, so calling it again is harmless.

import { createClient } from 'npm:@supabase/supabase-js@2.119.0';

const REPO = 'https://raw.githubusercontent.com/AdalynJin/makemova';
const CREW = ['mate', 'versa', 'arti', 'opus', 'plain'];
const FILES = [
  'marker@2x.png',
  ...CREW.flatMap((c) => [`${c}-top@2x.png`, `${c}-top-phone@2x.png`, `${c}-bottom@2x.png`, `${c}-bottom-phone@2x.png`]),
];

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Use POST.' }, { status: 405 });
  const ref = new URL(req.url).searchParams.get('ref') ?? 'main';
  if (!/^(main|[0-9a-f]{7,40})$/.test(ref)) return Response.json({ error: 'ref must be main or a commit sha.' }, { status: 400 });

  const copied: string[] = [];
  const failed: string[] = [];
  for (const file of FILES) {
    const res = await fetch(`${REPO}/${ref}/makemova/public/email/${encodeURIComponent(file).replace('%40', '@')}`);
    if (!res.ok) {
      failed.push(`${file}: GitHub ${res.status}`);
      continue;
    }
    const { error } = await admin.storage.from('email').upload(file, await res.arrayBuffer(), {
      contentType: 'image/png',
      cacheControl: '86400',
      upsert: true,
    });
    if (error) failed.push(`${file}: ${error.message}`);
    else copied.push(file);
  }
  return Response.json({ ref, copied: copied.length, failed }, { status: failed.length ? 207 : 200 });
});
