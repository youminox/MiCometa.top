-- MiCometa.top Supabase schema (project: ehwjvuhbimqakvzqbvvg)
-- Matches charlielingan.com/es/admin click tracking and indexing master cron (charlielingan-auto-indexer-150)

create table if not exists public.micometa_chat_config (
  id text primary key default 'default',
  is_enabled boolean not null default true,
  ai_model text not null default 'gpt-4o-mini',
  temperature numeric not null default 0.4,
  welcome_message text not null default '¡Hola! Soy el asesor de vuelo de MiCometa.top. Dime si buscas una cometa para niños, acrobática de 2 o 4 hilos o de tracción, el viento habitual en tu zona y tu presupuesto, y te recomiendo el modelo y la línea ideal en Amazon.',
  custom_instructions text not null default 'Eres el especialista técnico en cometas recreativas, infantiles, deportivas, acrobáticas (2 y 4 líneas), power kites de tracción, carretes con freno, líneas Dacron/Dyneema/Kevlar y construcción artesanal de MiCometa.top. Responde siempre en español claro y conciso. Incluye modelos reales (Prism, Invento HQ/HQ4, Peter Lynn, Cross Kites, Revolution, Günther, Schildkröt, Mint''s Colorful Life, Hengda, HONBO, Emma Kites, 9KM DWLIFE) y tags Amazon España (charlielingan-21) y USA/Latam (charlielingan-20).',
  updated_at timestamptz not null default now()
);

insert into public.micometa_chat_config (id)
values ('default')
on conflict (id) do nothing;

create table if not exists public.micometa_chat_sessions (
  id uuid primary key default gen_random_uuid(),
  visitor_id text,
  page_url text,
  user_agent text,
  first_user_message text,
  last_user_message text,
  messages_count integer not null default 0,
  clicks_count integer not null default 0,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  total_tokens integer not null default 0,
  estimated_cost_usd numeric not null default 0,
  model_used text not null default 'gpt-4o-mini',
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table if not exists public.micometa_chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.micometa_chat_sessions(id) on delete cascade,
  role text,
  content text,
  suggested_options jsonb,
  model text,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  total_tokens integer not null default 0,
  cost_usd numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.micometa_chat_clicks (
  id uuid primary key default gen_random_uuid(),
  session_id uuid,
  visitor_id text,
  article_slug text,
  article_title text,
  category text default 'amazon',
  target_url text,
  page_url text,
  created_at timestamptz not null default now()
);

create index if not exists idx_micometa_clicks_created_at on public.micometa_chat_clicks (created_at desc);
create index if not exists idx_micometa_clicks_category on public.micometa_chat_clicks (category);
create index if not exists idx_micometa_sessions_last_msg on public.micometa_chat_sessions (last_message_at desc);

alter table public.micometa_chat_config enable row level security;
alter table public.micometa_chat_sessions enable row level security;
alter table public.micometa_chat_messages enable row level security;
alter table public.micometa_chat_clicks enable row level security;

insert into public.amazon_domain_click_tables (domain, section_id, click_table)
values ('micometa.top', 'micometa', 'micometa_chat_clicks')
on conflict do nothing;

-- Register in the existing unique daily master cron (charlielingan-auto-indexer-150). Do NOT create a new cron.
insert into public.indexing_domains (domain, sitemap_url, canonical_origin, is_active, is_amazon)
values ('micometa.top', 'https://micometa.top/sitemap-index.xml', 'https://micometa.top', true, true)
on conflict do nothing;
