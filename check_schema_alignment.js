
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkSchema() {
    console.log('--- Checking productimage table ---');
    const { error: imageError } = await supabase.from('productimage').select('*').limit(1);
    if (imageError) {
        console.log(`❌ productimage: ${imageError.message}`);
    } else {
        console.log('✅ productimage exists');
    }

    console.log('\n--- Checking product_code column ---');
    const { data: prodData, error: prodError } = await supabase.from('product').select('*').limit(1);
    if (prodError) {
        console.log(`❌ product: ${prodError.message}`);
    } else if (prodData && prodData.length > 0) {
        if ('product_code' in prodData[0]) {
            console.log('✅ product_code exists');
        } else {
            console.log('❌ product_code MISSING');
        }
    } else {
        console.log('Info: product table is empty or could not fetch columns');
    }
}

checkSchema();
