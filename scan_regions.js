
const { Client } = require('pg');

const PROJECT_ID = 'mcylijmmihzhhdkgizot';
const REGIONS = [
    'ap-northeast-1', // Tokyo
    'ap-southeast-1', // Singapore
    'ap-south-1',     // Mumbai
    'us-east-1',      // N. Virginia
    'eu-central-1'    // Frankfurt
];
const PORT = 6543;
const USER = `postgres.${PROJECT_ID}`;
const DATABASE = 'postgres';
const PASSWORD = 'VDvUzCZ523ru1OsQ';

async function main() {
    for (const region of REGIONS) {
        const host = `aws-0-${region}.pooler.supabase.com`;
        console.log(`🔌 Testing region: ${region} (${host})...`);
        const client = new Client({
            host: host,
            port: PORT,
            user: USER,
            password: PASSWORD,
            database: DATABASE,
            ssl: { rejectUnauthorized: false },
            connectionTimeoutMillis: 5000
        });

        try {
            await client.connect();
            console.log(`✅ SUCCESS! Project found in ${region}.`);
            await client.end();
            return;
        } catch (e) {
            console.log(`  ❌ ${e.message}`);
        }
    }
}

main();
