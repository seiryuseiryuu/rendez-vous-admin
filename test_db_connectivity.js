const { Client } = require('pg');

const POOLER_HOST = 'aws-1-ap-southeast-1.pooler.supabase.com';
const DIRECT_HOST = 'db.cdkqtkmvhnsfiimtutnu.supabase.co';
const USER = 'postgres.cdkqtkmvhnsfiimtutnu';
const PASS = '1nsh4bdh@837';

async function testConnection(name, config) {
    console.log(`Testing ${name}...`);
    const client = new Client({
        ...config,
        connectionTimeoutMillis: 5000, // 5秒でタイムアウト
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log(`✅ ${name}: Connected!`);
        await client.end();
        return true;
    } catch (e) {
        console.log(`❌ ${name}: Failed - ${e.message}`);
        return false;
    }
}

async function main() {
    console.log('--- Database Password Check ---');
    const passwords = ['rendez.vous0920', 'kandhisui1207', '1nsh4bdh@837'];

    for (const p of passwords) {
        await testConnection(`Password: ${p}`, {
            host: DIRECT_HOST,
            port: 5432,
            user: 'postgres',
            password: p,
            database: 'postgres'
        });
    }
}

main();
