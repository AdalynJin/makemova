-- Public bucket for the product emails' images (card tops and bottoms, marker), so emails don't depend on a site deploy.
-- Anyone can read through the public URL; only the service role (email-images Edge Function) writes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('email', 'email', true, 1048576, array['image/png'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
