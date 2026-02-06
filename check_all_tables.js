
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function check() {
    console.log('--- Database Table Discovery ---');
    const tables = ['prompt', 'prompts', 'prompt_master', 'aimodel', 'Language', 'language', 'category', 'brand'];

    for (const table of tables) {
        console.log(`\nChecking table: [${table}]`);
        const { data, error } = await supabase.from(table).select('*').limit(1);

        if (error) {
            console.log(`Status: Not accessible or error: ${error.message}`);
            if (error.message.includes('column')) {
                // This means the table exists but the column used in internal select * failed (rare) or some other column error
            }
        } else {
            console.log(`Status: EXISTS (Found ${data.length} rows)`);
            if (data.length > 0) {
                console.log('Columns:', Object.keys(data[0]));
            } else {
                console.log('Table is empty. Attempting to get columns via invalid insert...');
                const { error: insertErr } = await supabase.from(table).insert({ x_invalid_column_x: true });
                if (insertErr) {
                    console.log('Error hint for columns:', insertErr.message);
                }
            }
        }
    }
}

check();
