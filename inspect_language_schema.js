
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function inspectLanguage() {
    console.log('Inspecting Language Table Schema...');
    // Try to insert a dummy record to provoke an error that lists columns, 
    // or just select and print keys if data exists.
    const { data, error } = await supabase.from('language').select('*').limit(1);

    if (data && data.length > 0) {
        console.log('Columns:', Object.keys(data[0]));
    } else {
        // failed to get keys from data, try error message technique
        const { error: insertErr } = await supabase.from('language').insert({ 'dummy_col': 'test' });
        console.log('Insert Error (reveals columns?):', insertErr?.message);
    }
}

inspectLanguage();
