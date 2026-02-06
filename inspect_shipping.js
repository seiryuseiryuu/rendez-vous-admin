
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function inspectShippingTables() {
    // Check for shipping-related tables
    const tables = ['shipping_rate', 'shippingrate', 'shipping', 'delivery_rate', 'deliveryrate', 'shipping_zone', 'shippingzone'];

    console.log('Searching for shipping tables...\n');

    for (const table of tables) {
        const { data, error } = await supabase.from(table).select('*').limit(1);

        if (!error) {
            console.log(`✅ Found table: ${table}`);
            if (data && data.length > 0) {
                console.log('   Columns:', Object.keys(data[0]));
            } else {
                console.log('   (empty table)');
            }
        }
    }

    // Try to insert to discover column names
    console.log('\nTrying to discover table structure...');
    const { error: shippingErr } = await supabase.from('shippingrate').insert({});
    if (shippingErr) {
        console.log('shippingrate:', shippingErr.message);
    }

    const { error: deliveryErr } = await supabase.from('shipping_rate').insert({});
    if (deliveryErr) {
        console.log('shipping_rate:', deliveryErr.message);
    }
}

inspectShippingTables();
