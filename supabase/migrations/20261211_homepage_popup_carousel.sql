alter table public.store_homepage_settings
  add column if not exists popup_config jsonb not null
  default '{"enabled":false,"text_mode":"per_slide","shared_title":"","shared_description":"","dismiss_once_per_session":true,"slides":[]}'::jsonb;

insert into public.store_homepage_settings (id)
values (1)
on conflict (id) do nothing;