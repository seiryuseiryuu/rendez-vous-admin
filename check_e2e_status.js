const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://hurnozmnonwcriwnjwps.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1cm5vem1ub253Y3Jpd25qd3BzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzU0NjYyMDAsImV4cCI6MjA1MTA0MjIwMH0.ar79r36h7NSq7cgs';

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    console.log('🔍 Checking End-to-End Data Status...\n');

    // 1. Get Latest Products
    const { data: products, error } = await supabase
        .from('Product')
        .select(`
            product_id, asin, source_title, status, shopify_product_id, created_at,
            ProductText(lang_code, title),
            Asset(asset_type, asset_url),
            ProductPrice(selling_price, currency_code)
        `)
        .order('created_at', { ascending: false })
        .limit(10);

    if (error) {
        console.error('❌ DB Error:', error);
        return;
    }

    if (!products || products.length === 0) {
        console.log('⚠️ No products found in Database.');
        return;
    }

    console.log(`Found ${products.length} recent products:\n`);

    for (const p of products) {
        console.log(`📦 [${p.asin}] ${p.source_title ? p.source_title.substring(0, 30) + '...' : 'No Title'}`);
        console.log(`   - Status: ${p.status}`);
        console.log(`   - Created: ${new Date(p.created_at).toLocaleString()}`);

        // Translation Check
        const en = p.ProductText.find(t => t.lang_code === 'en-GB');
        const fr = p.ProductText.find(t => t.lang_code === 'fr-FR');
        console.log(`   - Translation: EN=${en ? '✅' : '❌'} / FR=${fr ? '✅' : '❌'}`);

        // Image Check
        console.log(`   - Images: ${p.Asset.length} assets`);

        // Price Check
        if (p.ProductPrice && p.ProductPrice.length > 0) {
            const price = p.ProductPrice[0];
            console.log(`   - Price: ${price.selling_price} ${price.currency_code}`);
        } else {
            console.log(`   - Price: ❌ (Not calculated)`);
        }

        // Shopify Check
        if (p.shopify_product_id) {
            console.log(`   - Shopify: ✅ Linked (ID: ${p.shopify_product_id})`);
        } else {
            if (p.status === 'PUBLISHED') {
                console.log(`   - Shopify: ❌ Missing ID (Status is PUBLISHED)`);
            } else {
                console.log(`   - Shopify: ⏳ Pending (Status: ${p.status})`);
            }
        }
        console.log('--------------------------------------------------');
    }
}

main();
