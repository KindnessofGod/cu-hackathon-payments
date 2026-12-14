create table if not exists stage_events (
  id bigserial primary key,
  channel text not null,
  event text not null,
  payload jsonb not null,
  ts timestamptz not null default now()
);
create index if not exists stage_events_channel_id on stage_events (channel, id);
alter table stage_events enable row level security;
