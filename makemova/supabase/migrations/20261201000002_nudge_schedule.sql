-- Calls the nudge Edge Function every day at 16:00 UTC (8 AM Pacific).
-- The function sends nothing until RESEND_API_KEY and EMAIL_FROM are set as Edge Function secrets.
-- Project-specific: the URL is the Makemova Supabase project (gwaivxkjhpueewvgtdmt).

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'makemova-daily-nudge',
  '0 16 * * *',
  $$
  select net.http_post(
    url := 'https://gwaivxkjhpueewvgtdmt.supabase.co/functions/v1/nudge',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-nudge-token', (select decrypted_secret from vault.decrypted_secrets where name = 'nudge_cron_token')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);
