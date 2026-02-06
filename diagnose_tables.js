
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function listTables() {
    console.log('Target DB:', process.env.NEXT_PUBLIC_SUPABASE_URL);

    // Query information_schema to find all tables
    const { data: tables, error } = await supabase
        .rpc('get_table_info'); // Use standard SQL via custom function if exists, or try raw query if permitted?
    // Supabase JS client doesn't support raw SQL easily without rpc.
    // Let's try to infer from common table accesses or just check 'Product' vs 'product' explicitly.

    // Alternative: Check content of both potential tables explicitly

    console.log('Checking "product" (lowercase)...');
    const { count: countLower, error: errLower } = await supabase.from('product').select('*', { count: 'exact', head: true });
    if (errLower) console.log('Error checking "product":', errLower.message);
    else console.log('"product" count:', countLower);

    console.log('Checking "Product" (PascalCase)...');
    const { count: countUpper, error: errUpper } = await supabase.from('Product').select('*', { count: 'exact', head: true });
    if (errUpper) console.log('Error checking "Product":', errUpper.message);
    else console.log('"Product" count:', countUpper);

    // Check Job table for recent entries
    console.log('Checking Job table for WF-1...');
    const { data: jobs } = await supabase.from('job').select('*').limit(10).order('started_at', { ascending: false });
    console.log(JSON.stringify(jobs, null, 2));
}

listTables();
