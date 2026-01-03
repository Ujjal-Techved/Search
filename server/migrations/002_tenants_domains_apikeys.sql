-- Create tenants table
CREATE TABLE IF NOT EXISTS tenants (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  domain_count INTEGER NOT NULL DEFAULT 0,
  documents_indexed INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended'))
);

-- Create domains table
CREATE TABLE IF NOT EXISTS domains (
  id SERIAL PRIMARY KEY,
  url TEXT UNIQUE NOT NULL,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('crawling','indexed','pending','error')),
  pages_indexed INTEGER NOT NULL DEFAULT 0,
  last_crawl TIMESTAMPTZ NULL,
  next_crawl TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create API keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  key TEXT UNIQUE NOT NULL,
  masked TEXT NOT NULL,
  domain_id INTEGER NULL REFERENCES domains(id) ON DELETE CASCADE,
  scope TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_used TIMESTAMPTZ NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','revoked'))
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_domains_tenant_id ON domains (tenant_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_domain_id ON api_keys (domain_id);
