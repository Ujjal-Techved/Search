-- Create URLs table
CREATE TABLE IF NOT EXISTS urls (
  id SERIAL PRIMARY KEY,
  url VARCHAR(2048) NOT NULL,
  domain_id INTEGER NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  last_indexed TIMESTAMP,
  priority VARCHAR(10) NOT NULL DEFAULT 'medium',
  depth INTEGER NOT NULL DEFAULT 3,
  page_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(url)
);

-- Add index on domain_id for faster lookups
CREATE INDEX IF NOT EXISTS urls_domain_id_idx ON urls(domain_id);

-- Add index on status for filtering
CREATE INDEX IF NOT EXISTS urls_status_idx ON urls(status);
