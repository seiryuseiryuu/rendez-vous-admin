const { Client } = require('pg');
const client = new Client({
    connectionString: 'postgresql://postgres.hurnozmnonwcriwnjwps:VDvUzCZ523ru1OsQ@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres'
});

async function migrate() {
    await client.connect();
    console.log('--- Current Columns for prompt ---');
    const cols = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'prompt'");
    const columnNames = cols.rows.map(r => r.column_name);
    console.log(columnNames);

    if (columnNames.includes('description') && !columnNames.includes('prompt_name')) {
        console.log('Renaming description to prompt_name...');
        await client.query("ALTER TABLE prompt RENAME COLUMN description TO prompt_name");
    }

    if (columnNames.includes('prompt_text') && !columnNames.includes('prompt_template')) {
        console.log('Renaming prompt_text to prompt_template...');
        await client.query("ALTER TABLE prompt RENAME COLUMN prompt_text TO prompt_template");
    }

    if (!columnNames.includes('purpose')) {
        console.log('Adding purpose column...');
        await client.query("ALTER TABLE prompt ADD COLUMN purpose TEXT");
    }

    console.log('Migration completed!');
    await client.end();
}

migrate().catch(console.error);
