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

        console.log('--- All Tables ---');
        const res = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name
        `);
        console.table(res.rows);

    } catch (e) {
        console.error(e);
    } finally {
        await client.end();
    }
}

main();
