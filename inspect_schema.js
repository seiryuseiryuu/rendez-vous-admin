
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function inspect() {
    console.log('Inspecting Job Table...');
    const { data: jobs } = await supabase.from('job').select('*').limit(1);
    if (jobs && jobs.length > 0) {
        console.log('Job Columns:', Object.keys(jobs[0]));
    } else {
        console.log('Job table empty or error');
    }

    console.log('Inspecting Product Table...');
    const { data: products } = await supabase.from('product').select('*').limit(1);
    if (products && products.length > 0) {
        console.log('Product Columns:', Object.keys(products[0]));
    } else {
        console.log('Product table empty or error');
    }
}

inspect();
