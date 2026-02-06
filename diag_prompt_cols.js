
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function check() {
    console.log('--- Inspecting Columns of the "prompt" table ---');
    const { error } = await supabase.from('prompt').insert({ dummy_column_test: true });
    if (error) {
        console.log('Error message (should contain valid columns):');
        console.log(error.message);
    } else {
        console.log('Insert unexpectedly succeeded.');
    }
}

check();
