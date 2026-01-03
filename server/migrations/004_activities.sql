-- Create Activities table
CREATE TABLE IF NOT EXISTS activities (
  id SERIAL PRIMARY KEY,
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id INTEGER,
  entity_name VARCHAR(255),
  status VARCHAR(20) NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE,
  domain_id INTEGER REFERENCES domains(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Add index on created_at for faster sorting
CREATE INDEX IF NOT EXISTS activities_created_at_idx ON activities(created_at);

-- Add index on entity_type for filtering
CREATE INDEX IF NOT EXISTS activities_entity_type_idx ON activities(entity_type);

-- Add index on status for filtering
CREATE INDEX IF NOT EXISTS activities_status_idx ON activities(status);
