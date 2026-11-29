-- Optional free-tier Supabase PostgreSQL schema for AI Agentic Web 2.0
-- Run inside the Supabase SQL Editor if you connect SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.

create table if not exists agent_sessions (
  session_id text primary key,
  context jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists booking_requests (
  reference_id text primary key,
  sample_id text not null,
  brand_name text not null,
  city text not null,
  service text not null,
  preferred_date text not null,
  preferred_time text not null,
  area text not null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  notes text,
  source text not null default 'website-form',
  status text not null default 'requested',
  created_at timestamptz not null default now()
);

create table if not exists quotation_requests (
  reference_id text primary key,
  sample_id text not null,
  brand_name text not null,
  city text not null,
  service text not null,
  detail_option text not null,
  requirements text not null,
  timeframe text not null,
  area text,
  pricing_mode text not null,
  customer_name text not null,
  customer_contact text not null,
  source text not null default 'website-form',
  status text not null default 'pending_business_review',
  created_at timestamptz not null default now()
);

create table if not exists agency_inquiries (
  reference_id text primary key,
  name text not null,
  email text not null,
  business_type text not null,
  capabilities jsonb not null default '[]'::jsonb,
  notes text not null,
  status text not null default 'received',
  created_at timestamptz not null default now()
);

create table if not exists human_handoffs (
  reference_id text primary key,
  sample_id text not null,
  brand_name text not null,
  city text not null,
  urgency text not null default 'normal',
  reason text not null,
  summary text not null,
  customer_name text not null,
  customer_contact text not null,
  status text not null default 'handoff_queued',
  created_at timestamptz not null default now()
);

create table if not exists error_logs (
  id text primary key,
  endpoint text not null,
  code text not null,
  summary text not null,
  created_at timestamptz not null default now()
);
