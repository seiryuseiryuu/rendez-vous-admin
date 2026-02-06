require('dotenv').config({ path: './.env.local' });

// Use same config as existing scripts
const PROJECT_ID = 'mcylijmmihzhhdkgizot';
const HOST = 'aws-1-ap-southeast-2.pooler.supabase.com';
const PORT = 6543;
const USER = `postgres.${PROJECT_ID}`;
const DATABASE = 'postgres';
const PASSWORD = process.env.POSTGRES_PASSWORD || 'VDvUzCZ523ru1OsQ';

async function main() {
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
        console.log('🚀 Deploying Target Language Migration...');

        const sqlPath = path.join(__dirname, '../sql/migration_add_target_lang.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        await client.query(sql);
        console.log('✅ Migration applied successfully.');

    } catch (e) {
        console.error('❌ Migration failed:', e.message);
    } finally {
        await client.end();
    }
}

main();
