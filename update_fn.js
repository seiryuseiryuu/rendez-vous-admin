const { Client } = require('pg');

const sql = `
CREATE OR REPLACE FUNCTION find_or_create_category(
  p_category_name TEXT,
  p_source_type TEXT DEFAULT 'AMAZON',
  p_level INTEGER DEFAULT 0,
  p_browse_node_id TEXT DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
  v_category_id BIGINT;
BEGIN
  IF p_category_name IS NULL OR TRIM(p_category_name) = '' THEN
    RETURN NULL;
  END IF;
  
  -- Try to find existing category by name AND source_type to avoid mixing Amazon and Internal
  SELECT category_id INTO v_category_id
  FROM Category
  WHERE category_name = TRIM(p_category_name) 
    AND (source_type = p_source_type OR (source_type IS NULL AND p_source_type = 'INTERNAL'))
  LIMIT 1;
  
  IF v_category_id IS NULL THEN
    INSERT INTO Category (category_name, source_type, level, amazon_browse_node_id, created_at, updated_at)
    VALUES (TRIM(p_category_name), p_source_type, p_level, p_browse_node_id, NOW(), NOW())
    ON CONFLICT (category_name) DO UPDATE SET
      source_type = EXCLUDED.source_type,
      level = EXCLUDED.level,
      amazon_browse_node_id = COALESCE(EXCLUDED.amazon_browse_node_id, Category.amazon_browse_node_id),
      updated_at = NOW()
    RETURNING category_id INTO v_category_id;
    
    -- If ON CONFLICT DO NOTHING was used or update failed to return ID
    IF v_category_id IS NULL THEN
      SELECT category_id INTO v_category_id
      FROM Category
      WHERE category_name = TRIM(p_category_name) AND source_type = p_source_type;
    END IF;
  END IF;
  
  RETURN v_category_id;
END;
$$ LANGUAGE plpgsql;
`;

async function main() {
  const client = new Client({
    host: 'aws-1-ap-southeast-2.pooler.supabase.com',
    port: 6543,
    user: 'postgres.mcylijmmihzhhdkgizot',
    password: 'VDvUzCZ523ru1OsQ',
    database: 'postgres',
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    await client.query(sql);
    console.log('✅ Function [find_or_create_category] updated successfully.');
  } catch (e) {
    console.error('❌ Failed to update function:', e.message);
  } finally {
    await client.end();
  }
}

main();
