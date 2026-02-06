
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function inspect() {
    // Get all tables
    const tables = ['category', 'brand', 'product', 'producttext', 'price', 'job', 'language', 'searchcondition'];

    for (const table of tables) {
        console.log(`\n=== ${table.toUpperCase()} ===`);

        // Try to insert a minimal row to see the required columns
        const { error } = await supabase.from(table).insert({});

        if (error) {
            // Parse error to find column names
            if (error.message.includes('schema cache')) {
                // Try select to get column list
                const { data, error: selErr } = await supabase.from(table).select('*').limit(0);
                if (selErr) {
                    console.log(`  Error: ${selErr.message}`);
                } else {
                    console.log(`  (Empty table, no columns visible)`);
                }
            } else {
                console.log(`  ${error.message}`);
            }
        }
    }
}

inspect();
