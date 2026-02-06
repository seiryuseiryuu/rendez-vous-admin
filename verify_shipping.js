
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function verifyShippingRates() {
    console.log('Verifying Shipping Rates...\n');

    const { data, count, error } = await supabase
        .from('shippingrate')
        .select('*', { count: 'exact' })
        .eq('origin_country', 'JP')
        .eq('carrier', '国際郵便')
        .order('dest_country')
        .order('weight_min_g');

    if (error) {
        console.log('Error:', error.message);
        return;
    }

    console.log(`Total records: ${count}\n`);

    // Group by destination
    const byDest = {};
    data.forEach(r => {
        if (!byDest[r.dest_country]) byDest[r.dest_country] = [];
        byDest[r.dest_country].push(r);
    });

    for (const [dest, rates] of Object.entries(byDest)) {
        console.log(`JP → ${dest}: ${rates.length} rates`);
        rates.slice(0, 3).forEach(r => {
            console.log(`   ${r.weight_min_g}-${r.weight_max_g}g: ¥${r.rate_amount}`);
        });
        if (rates.length > 3) console.log('   ...');
    }
}

verifyShippingRates();
