
const { Client } = require('pg');

const PROJECT_ID = 'mcylijmmihzhhdkgizot';
const HOST = 'aws-1-ap-southeast-2.pooler.supabase.com';
const PORT = 6543;
const USER = `postgres.${PROJECT_ID}`;
const DATABASE = 'postgres';
const PASSWORD = 'VDvUzCZ523ru1OsQ';

async function main() {
    const client = new Client({
        host: HOST,
        port: PORT,
        user: USER,
        password: PASSWORD,
        database: DATABASE,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('🚀 Starting Schema Updates...');

        // 1. Add product_code to product table
        console.log('1. Adding product_code to product...');
        await client.query('ALTER TABLE product ADD COLUMN IF NOT EXISTS product_code TEXT;');

        // 2. Ensure productimage table exists and has correct columns
        console.log('2. Ensuring productimage table exists...');
        await client.query(`
            CREATE TABLE IF NOT EXISTS productimage (
                image_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
                product_id BIGINT REFERENCES product(product_id) ON DELETE CASCADE,
                image_url TEXT NOT NULL,
                display_order INT DEFAULT 0,
                is_primary BOOLEAN DEFAULT false,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            );
            
            -- Add indexes if they don't exist
            CREATE INDEX IF NOT EXISTS idx_productimage_product_id ON productimage(product_id);
        `);

        console.log('✅ Schema updates completed successfully.');
    } catch (e) {
        console.error('❌ Schema update failed:', e.message);
    } finally {
        await client.end();
    }
}

main();
