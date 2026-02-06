const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const HOST = 'aws-1-ap-southeast-1.pooler.supabase.com';
const PORT = 6543;
const USER = 'postgres.cdkqtkmvhnsfiimtutnu';
const DATABASE = 'postgres';
const PASSWORD = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNka3F0a212aG5zZmlpbXR1dG51Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTMxMTA5MSwiZXhwIjoyMDgwODg3MDkxfQ.bfDXRlQpelQ3bZSN5PdA9iv8NaMDofoQVMyw5P-2XLg';

async function main() {
    console.log('🚀 Deploying Schema to New Supabase Project...');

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
        console.log('✅ Connected to Database!');

        const files = [
            'db_unified_schema.sql',
            'db_gmc_schema_extension.sql',
            'db_search_condition_v2.sql',
            // Add sample data if needed, but let's stick to schema first
            // 'db_sample_data.sql' 
        ];

        for (const file of files) {
            const filePath = path.join(__dirname, '..', file);
            if (fs.existsSync(filePath)) {
                console.log(`📄 Executing ${file}...`);
                const sql = fs.readFileSync(filePath, 'utf8');
                try {
                    await client.query(sql);
                    console.log(`  ✅ Success`);
                } catch (e) {
                    console.error(`  ❌ Error in ${file}:`, e.message);
                }
            } else {
                console.warn(`  ⚠️ File not found: ${file}`);
            }
        }

    } catch (e) {
        console.error('❌ Connection Error:', e.message);
    } finally {
        await client.end();
    }
}

main();
