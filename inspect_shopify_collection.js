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

        console.log('--- Columns in table [shopify_collection] ---');
        const colRes = await client.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE lower(table_name) = 'shopify_collection'
        `);
        console.table(colRes.rows);

        console.log('\n--- Sample data from [shopify_collection] ---');
        const dataRes = await client.query(`SELECT * FROM shopify_collection LIMIT 20`);
        console.table(dataRes.rows);

    } catch (e) {
        console.error(e);
    } finally {
        await client.end();
    }
}

main();
