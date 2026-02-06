
const { Client } = require('pg');

const PROJECT_ID = 'mcylijmmihzhhdkgizot';
const HOST = 'aws-1-ap-southeast-1.pooler.supabase.com';
const PORT = 6543;
const USER = `postgres.${PROJECT_ID}`;
const DATABASE = 'postgres';
const PASSWORD = 'VDvUzCZ523ru1OsQ';

async function main() {
    console.log(`🔌 Verifying provided password for ${PROJECT_ID}...`);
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
        console.log('✅ SUCCESS! Password is valid.');
        const res = await client.query('SELECT current_database(), current_user');
        console.log('Info:', res.rows[0]);
        await client.end();
    } catch (e) {
        console.error('❌ FAILED:', e.message);
    }
}

main();
