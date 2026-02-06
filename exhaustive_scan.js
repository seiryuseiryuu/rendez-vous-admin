
const { Client } = require('pg');

const PROJECT_ID_1 = 'mcylijmmihzhhdkgizot'; // In .env.local
const PROJECT_ID_2 = 'hurnozmnonwcriwnjwps'; // In Report

const CANDIDATES = [
    { pid: PROJECT_ID_1, host: 'aws-0-ap-northeast-1.pooler.supabase.com' },
    { pid: PROJECT_ID_1, host: 'aws-1-ap-northeast-1.pooler.supabase.com' },
    { pid: PROJECT_ID_1, host: 'aws-0-ap-southeast-1.pooler.supabase.com' },
    { pid: PROJECT_ID_1, host: 'aws-1-ap-southeast-1.pooler.supabase.com' },
    { pid: PROJECT_ID_1, host: 'aws-1-ap-south-1.pooler.supabase.com' }, // From report host
    { pid: PROJECT_ID_2, host: 'aws-1-ap-south-1.pooler.supabase.com' }, // From report user+host
];

const PORT = 6543;
const DATABASE = 'postgres';
const PASSWORD = 'VDvUzCZ523ru1OsQ';

async function main() {
    for (const item of CANDIDATES) {
        const user = `postgres.${item.pid}`;
        console.log(`🔌 Testing: ${user} @ ${item.host}...`);
        const client = new Client({
            host: item.host,
            port: PORT,
            user: user,
            password: PASSWORD,
            database: DATABASE,
            ssl: { rejectUnauthorized: false },
            connectionTimeoutMillis: 5000
        });

        try {
            await client.connect();
            console.log(`✅ SUCCESS! Project ${item.pid} found at ${item.host}.`);
            await client.end();
            return;
        } catch (e) {
            console.log(`  ❌ ${e.message}`);
        }
    }
}

main();
