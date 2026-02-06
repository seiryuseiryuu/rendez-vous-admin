
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// 送料表データ (from uploaded image)
// Zone: 国際郵便JP→英語圏+フランス / Carrier: 国際郵便
const shippingRates = [
    { weight_min: 0, weight_max: 250, price: 1330 },
    { weight_min: 251, weight_max: 500, price: 1690 },
    { weight_min: 501, weight_max: 1000, price: 2590 },
    { weight_min: 1001, weight_max: 1500, price: 3490 },
    { weight_min: 1501, weight_max: 2000, price: 4390 },
    { weight_min: 2001, weight_max: 3000, price: 6190 },
    { weight_min: 3001, weight_max: 4000, price: 7990 },
    { weight_min: 4001, weight_max: 5000, price: 9790 },
    { weight_min: 5001, weight_max: 6000, price: 11590 },
    { weight_min: 6001, weight_max: 7000, price: 13390 },
];

// Destination countries for "英語圏+フランス" zone
const destinations = ['US', 'GB', 'CA', 'AU', 'NZ', 'IE', 'FR'];

async function seedShippingRates() {
    console.log('🚚 Seeding Shipping Rates...\n');
    console.log('Zone: 国際郵便JP→英語圏+フランス');
    console.log('Carrier: 国際郵便\n');

    let insertedCount = 0;

    for (const dest of destinations) {
        console.log(`📦 Creating rates for JP → ${dest}...`);

        for (const rate of shippingRates) {
            const { error } = await supabase.from('shippingrate').insert({
                origin_country: 'JP',
                dest_country: dest,
                weight_min_g: rate.weight_min,
                weight_max_g: rate.weight_max,
                rate_amount: rate.price,
                currency_code: 'JPY',
                carrier: '国際郵便',
                delivery_days_min: 7,
                delivery_days_max: 14,
                is_active: true
            });

            if (error) {
                console.log(`  ❌ ${rate.weight_min}-${rate.weight_max}g: ${error.message}`);
            } else {
                insertedCount++;
            }
        }
    }

    console.log(`\n✅ Inserted ${insertedCount} shipping rates`);
    console.log(`   Destinations: ${destinations.join(', ')}`);
    console.log(`   Weight ranges: ${shippingRates.length}`);
}

seedShippingRates();
