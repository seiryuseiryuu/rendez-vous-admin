
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function inspect() {
    console.log('Inspecting Language Table...');
    const { data: langs, error: langErr } = await supabase.from('language').select('*');
    if (langErr) console.log('Error:', langErr.message);
    else {
        console.log(`Found ${langs.length} languages:`);
        langs.forEach(l => console.log(` - ${l.code || l.lang_code} (${l.name || l.name_en})`));
    }

    console.log('\nInspecting Product Table for Custom ID...');
    const { data: products, error: prodErr } = await supabase.from('product').select('*').limit(1);
    if (prodErr) console.log('Error:', prodErr.message);
    else if (products.length > 0) {
        console.log('Product Columns:', Object.keys(products[0]));
    }
}

inspect();
