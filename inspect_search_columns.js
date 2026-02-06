
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function inspect() {
    console.log('Inspecting searchcondition Table...');
    const { data, error } = await supabase.from('searchcondition').select('*').limit(1);
    if (error) {
        console.error('Error:', error.message);
    } else if (data && data.length > 0) {
        console.log('Columns:', JSON.stringify(Object.keys(data[0])));
    } else {
        console.log('Table empty, checking RPC or other ways...');
        // Fallback: try to get column names via a dummy update or select
        const { data: cols, error: colErr } = await supabase.rpc('get_table_columns', { table_name: 'searchcondition' });
        if (colErr) console.log('RPC Error:', colErr.message);
        else console.log('RPC Columns:', cols);
    }
}

inspect();
