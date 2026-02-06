
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const products = [
    {
        asin: 'B08H8B6W3L',
        title: 'CeraVe Moisturizing Cream | Body and Face Moisturizer for Dry Skin',
        brand: 'CeraVe',
        category: 'Skincare',
        image_url: 'https://m.media-amazon.com/images/I/61SQt5ZtC+L._AC_SX679_.jpg',
        price: 19.99,
        currency: 'USD'
    },
    {
        asin: 'B01M3XS4H3',
        title: 'The Ordinary Niacinamide 10% + Zinc 1%',
        brand: 'The Ordinary',
        category: 'Serums',
        image_url: 'https://m.media-amazon.com/images/I/51wXkgCg8IL._AC_SX679_.jpg',
        price: 6.50,
        currency: 'USD'
    },
    {
        asin: 'B0014M6666',
        title: 'Neutrogena Hydro Boost Water Gel',
        brand: 'Neutrogena',
        category: 'Moisturizers',
        image_url: 'https://m.media-amazon.com/images/I/71w6tJ8yNRL._AC_SX679_.jpg',
        price: 17.40,
        currency: 'USD'
    },
    {
        asin: 'B07YZ47149',
        title: 'La Roche-Posay Toleriane Double Repair Face Moisturizer',
        brand: 'La Roche-Posay',
        category: 'Moisturizers',
        image_url: 'https://m.media-amazon.com/images/I/61h3N9f9bHL._AC_SX679_.jpg',
        price: 22.99,
        currency: 'USD'
    },
    {
        asin: 'B07NDV9H5P',
        title: 'Innisfree Daily UV Defense Sunscreen',
        brand: 'Innisfree',
        category: 'Sunscreen',
        image_url: 'https://m.media-amazon.com/images/I/51a3kK2VvJL._AC_SX679_.jpg',
        price: 16.00,
        currency: 'USD'
    },
    {
        asin: 'B097424266',
        title: 'COSRX Snail Mucin 96% Power Repairing Essence',
        brand: 'COSRX',
        category: 'Essence',
        image_url: 'https://m.media-amazon.com/images/I/61+y57VwJQL._AC_SX679_.jpg',
        price: 14.50,
        currency: 'USD'
    }
];

async function seed() {
    console.log('🌱 Seeding Data...');

    // 1. Insert Job
    const jobId = crypto.randomUUID();
    const { error: jobError } = await supabase.from('job').insert({
        job_id: jobId,
        workflow_name: 'WF-1_Automatic_Import',
        status: 'SUCCESS',
        triggered_by: 'SCHEDULE',
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString()
    });

    if (jobError) console.error('Job Error:', jobError);
    else console.log('✅ Job Log Created');

    // 2. Insert Products
    for (const p of products) {
        // Upsert Brand
        const { data: brand, error: brandErr } = await supabase.from('brand')
            .upsert({ name_en: p.brand, name_ja: p.brand }, { onConflict: 'name_en' })
            .select('id').single();

        // Upsert Category
        const { data: cat, error: catErr } = await supabase.from('category')
            .upsert({ name_en: p.category, name_ja: p.category }, { onConflict: 'name_en' })
            .select('id').single();

        const { data: prod, error: prodErr } = await supabase.from('product').upsert({
            asin: p.asin,
            source_title: p.title, // Correct Column
            brand_id: brand?.id,
            category_id: cat?.id,
            amazon_url: `https://www.amazon.com/dp/${p.asin}`,
            status: 'active'
        }, { onConflict: 'asin' }).select('product_id').single(); // Must select PK

        if (prodErr) console.error(`Product Error (${p.asin}):`, prodErr.message);
        else {
            console.log(`✅ Product Created: ${p.title.substring(0, 20)}...`);

            // Insert Price
            await supabase.from('price').insert({
                product_id: prod.product_id, // Use correct PK key
                amount: p.price,
                currency: p.currency,
                recorded_at: new Date().toISOString()
            });

            // Insert Text (Mock translation)
            await supabase.from('producttext').insert({
                product_id: prod.product_id,
                lang_code: 'ja',
                title: `[翻訳] ${p.title}`,
                description: 'これは自動インポートされた商品の日本語説明文です。成分：ナイアシンアミド...'
            });
        }
    }

    console.log('🎉 Seeding Complete. Data should be visible in Admin Panel.');
}

seed();
