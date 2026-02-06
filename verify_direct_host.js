
const { Client } = require('pg');

const PROJECT_ID = 'mcylijmmihzhhdkgizot';
const HOST = `db.${PROJECT_ID}.supabase.co`; // Direct connection host
const PORT = 5432;
const USER = 'postgres';
const DATABASE = 'postgres';
const PASSWORD = 'VDvUzCZ523ru1OsQ';

async function main() {
    console.log(`🔌 Testing direct connection to ${HOST}...`);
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
        console.log('✅ SUCCESS! Password is valid for direct connection.');
        const res = await client.query('SELECT current_database(), current_user');
        console.log('Info:', res.rows[0]);
        await client.end();
    } catch (e) {
        console.error('❌ FAILED:', e.message);

        // Try with pooled user just in case
        console.log(`\n🔌 Retrying with pooled user postgres.${PROJECT_ID}...`);
        const client2 = new Client({
            host: HOST,
            port: PORT,
            user: `postgres.${PROJECT_ID}`,
            password: PASSWORD,
            database: DATABASE,
            ssl: { rejectUnauthorized: false }
        });
        try {
            await client2.connect();
            console.log('✅ SUCCESS! Password is valid with pooled user format.');
            await client2.end();
        } catch (e2) {
            console.error('❌ FAILED AGAIN:', e2.message);
        }
    }
}

main();
