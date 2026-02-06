const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const HOST = 'aws-1-ap-southeast-1.pooler.supabase.com';
const PORT = 6543;
const USER = 'postgres.cdkqtkmvhnsfiimtutnu';
const DATABASE = 'postgres';
const PASSWORD = '1nsh4bdh@837'; // Provided by User

async function main() {
    console.log('🚀 Deploying Schema (Retry via CLI)...');

    // Read the Master SQL
    // Parent dir of rendez-vous-admin is Rendez-vous
    const sqlPath = path.join(__dirname, '..', 'db_master_setup.txt');
    if (!fs.existsSync(sqlPath)) {
        console.error('❌ Master SQL not found at ' + sqlPath);
        return;
    }
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log(`Loaded SQL: ${sql.length} bytes`);

    const client = new Client({
        host: HOST,
        port: PORT,
        user: USER,
        password: PASSWORD,
        database: DATABASE,
        ssl: { rejectUnauthorized: false }
    });

    try {
        console.log('Connecting...');
        await client.connect();
        console.log('✅ Connected to Database!');

        console.log('Executing SQL...');
        await client.query(sql);
        console.log('✅ Schema Executed Successfully!');
    } catch (e) {
        console.error('❌ DB Error:', e.message);
    } finally {
        await client.end();
    }
}

main();
