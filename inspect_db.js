const { Client } = require('pg');
const client = new Client({
    connectionString: 'postgresql://postgres.hurnozmnonwcriwnjwps:VDvUzCZ523ru1OsQ@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres'
});

async function inspect() {
    await client.connect();
    console.log('--- Tables ---');
    const tables = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
    console.log(tables.rows.map(r => r.table_name));

    console.log('\n--- Columns for prompt ---');
    try {
        const columns = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'prompt'");
        console.log(columns.rows);
    } catch (e) {
        console.log('Error getting columns for prompt:', e.message);
    }

    console.log('\n--- Data in prompt ---');
    try {
        const data = await client.query("SELECT * FROM prompt");
        console.log(data.rows);
    } catch (e) {
        console.log('Error getting data from prompt:', e.message);
    }

    await client.end();
}

inspect();
