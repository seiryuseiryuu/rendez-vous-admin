const { Client } = require('pg');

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

        // 1. Update categories created today or linked to products with ASINs to AMAZON
        const res = await client.query(`
            UPDATE category 
            SET source_type = 'AMAZON' 
            WHERE created_at >= '2026-02-05' 
               OR category_id IN (SELECT DISTINCT category_id FROM product WHERE asin IS NOT NULL)
        `);
        console.log(`✅ Updated ${res.rowCount} categories to AMAZON.`);

        // 2. Ensure all other categories are INTERNAL if they are not already
        const res2 = await client.query(`
            UPDATE category 
            SET source_type = 'INTERNAL' 
            WHERE source_type IS NULL
        `);
        console.log(`✅ Initialized ${res2.rowCount} categories as INTERNAL.`);

    } catch (e) {
        console.error('❌ Migration failed:', e.message);
    } finally {
        await client.end();
    }
}

main();
