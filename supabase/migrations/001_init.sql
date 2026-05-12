-- Cache delle risposte API Figma (V1)
-- Salva i dati PARSATI (non il raw response da 692KB)
create table if not exists figma_files_cache (
  id uuid primary key default gen_random_uuid(),
  file_key text not null,
  data jsonb not null,
  cached_at timestamptz default now(),
  expires_at timestamptz not null,
  unique(file_key)
);

create index if not exists idx_figma_files_cache_expires
  on figma_files_cache(expires_at);
