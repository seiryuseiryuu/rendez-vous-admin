
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkStatus() {
    console.log('--- Language Status ---');
    const { data: langs, count } = await supabase.from('language').select('*', { count: 'exact' });
    console.log(`Total languages: ${count}`);
    langs?.slice(0, 5).forEach(l => console.log(`- ${l.lang_code}: ${l.lang_name} (Active: ${l.is_active})`));
    if (langs && langs.length > 5) console.log('...');

    console.log('\n--- Shopify Product Status ---');
    const { data: shopifyProds, count: shopifyCount } = await supabase
        .from('product')
        .select('product_id, shopify_product_id')
        .not('shopify_product_id', 'is', null);

    console.log(`Products synced to Shopify: ${shopifyProds?.length || 0}`);
    shopifyProds?.slice(0, 5).forEach(p => console.log(`- Product ID ${p.product_id} -> Shopify ID ${p.shopify_product_id}`));
}

checkStatus();
