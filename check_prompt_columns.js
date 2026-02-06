
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function check() {
    console.log('--- Prompt Table Diagnostic ---');

    // Check if table exists
    const { data: d1, error: e1 } = await supabase.from('prompt').select('*').limit(1);
    if (e1) {
        console.error('Select Error:', e1.message);
    } else {
        console.log('Table exists. Row count limit 1:', d1.length);
        if (d1.length > 0) {
            console.log('Columns found in existing row:', Object.keys(d1[0]));
        }
    }

    // Attempt to get column hints from error
    console.log('\n--- Attempting invalid insert for column hints ---');
    const { error: e2 } = await supabase.from('prompt').insert({ X_INVALID_COLUMN_X: true });
    if (e2) {
        console.log('Error Message:', e2.message);
    }
}

check();
