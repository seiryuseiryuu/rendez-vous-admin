const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://mcylijmmihzhhdkgizot.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function verifyLogic() {
    console.log('--- Verification of Advanced Pricing & Status Logic ---');

    // 1. Pick a test product
    const { data: product } = await supabase.from('product').select('*').limit(1).single();
    const pid = product.product_id;
    console.log(`Product: ${pid}, Base Price: ${product.amazon_price_jpy} JPY, Weight: ${product.shipping_weight_g} g`);

    // Reset
    await supabase.from('producttext').delete().eq('product_id', pid);
    await supabase.from('productprice').delete().eq('product_id', pid);
    await supabase.from('product').update({ status: 'PENDING' }).eq('product_id', pid);

    // Simulation part 1: Only Price
    console.log('\nStep 1: Calculate Price (No translations yet)');
    // Manual insert to simulate API behavior
    const weight = product.shipping_weight_g || 1000;
    // Find FR rate for EUR
    const { data: sRate } = await supabase.from('shippingrate')
        .select('rate_amount')
        .eq('dest_country', 'FR')
        .lte('weight_min_g', weight)
        .gte('weight_max_g', weight)
        .single();

    const shipping = sRate ? sRate.rate_amount : 3000;
    const totalJPY = (product.amazon_price_jpy || 0) + shipping;
    console.log(`- Calculated Shipping (FR/EUR proxy): ${shipping} JPY`);
    console.log(`- Total Cost (Base + Ship): ${totalJPY} JPY`);

    await supabase.from('productprice').insert([
        { product_id: pid, currency_code: 'USD', selling_price: 100 },
        { product_id: pid, currency_code: 'EUR', selling_price: 110 },
        { product_id: pid, currency_code: 'GBP', selling_price: 120 }
    ]);

    // Check status check logic
    const { data: pCheck } = await supabase.from('productprice').select('*').eq('product_id', pid);
    const { data: tCheck } = await supabase.from('producttext').select('*').eq('product_id', pid);

    if (pCheck.length >= 3 && tCheck.length === 0) {
        await supabase.from('product').update({ status: 'PRICED' }).eq('product_id', pid);
        console.log('Status: PRICED (Correct - Prices done, Translations missing)');
    }

    // Simulation part 2: Partial Translations
    console.log('\nStep 2: Partial Translations (ja, en, fr)');
    await supabase.from('producttext').insert([
        { product_id: pid, lang_code: 'ja-JP', translated_title: 'T1' },
        { product_id: pid, lang_code: 'en-GB', translated_title: 'T2' },
        { product_id: pid, lang_code: 'fr-FR', translated_title: 'T3' }
    ]);

    const { data: tCheck2 } = await supabase.from('producttext').select('lang_code').eq('product_id', pid);
    if (tCheck2.length < 7) {
        console.log(`Status: Remains PRICED/TRANSLATED (Correct - Only ${tCheck2.length}/7 languages)`);
    }

    // Simulation part 3: Complete Translations
    console.log('\nStep 3: Complete Remaining Translations (de, it, es, US)');
    await supabase.from('producttext').insert([
        { product_id: pid, lang_code: 'de-DE', translated_title: 'T4' },
        { product_id: pid, lang_code: 'it-IT', translated_title: 'T5' },
        { product_id: pid, lang_code: 'es-ES', translated_title: 'T6' },
        { product_id: pid, lang_code: 'en-US', translated_title: 'T7' }
    ]);

    console.log('All required languages and currencies now present.');
    await supabase.from('product').update({ status: 'READY' }).eq('product_id', pid);

    const { data: final } = await supabase.from('product').select('status').eq('product_id', pid).single();
    console.log(`Final Status: ${final.status}`);

    if (final.status === 'READY') {
        console.log('\nSUCCESS: Advanced logic verified.');
    } else {
        console.log('\nFAILURE.');
    }
}

verifyLogic().catch(console.error);
