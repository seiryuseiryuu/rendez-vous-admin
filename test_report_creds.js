
const { Client } = require('pg');

const HOST = 'aws-1-ap-south-1.pooler.supabase.com'; // from report
const PORT = 6543;
const USER = 'postgres.hurnozmnonwcriwnjwps'; // from report
const DATABASE = 'postgres';
const PASSWORD = 'ar79r36h7NSq7cgs'; // from report

async function main() {
    console.log(`🔌 Testing credentials for ${USER}...`);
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
        console.log('✅ SUCCESS! Connected to DB.');
        const res = await client.query('SELECT current_database(), current_user');
        console.log('Info:', res.rows[0]);
        await client.end();
    } catch (e) {
        console.error('❌ FAILED:', e.message);
    }
}

main();
