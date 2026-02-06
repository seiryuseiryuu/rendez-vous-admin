
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function inspect() {
    console.log('Inspecting searchcondition Columns via information_schema...');
    // Note: Supabase JS client doesn't support selecting from information_schema directly easily without RPC
    // But we can try to use the REST API if we have the service role key, or just a sophisticated select if allowed.
    // Alternatively, I will just select a single row and print ALL keys explicitly.
    const { data, error } = await supabase.from('searchcondition').select('*').limit(1);

    if (error) {
        console.error('Error:', error.message);
    } else if (data && data.length > 0) {
        const columns = Object.keys(data[0]);
        columns.forEach(col => console.log(col));
    } else {
        console.log('No data in searchcondition table.');
    }
}

inspect();
