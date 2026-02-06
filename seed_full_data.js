
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Amazon Beauty Categories (Hierarchical)
const amazonCategories = [
    { category_name: 'Beauty & Personal Care' },
    { category_name: 'Skin Care' },
    { category_name: 'Face' },
    { category_name: 'Moisturizers' },
    { category_name: 'Serums' },
    { category_name: 'Cleansers' },
    { category_name: 'Sun Care' },
    { category_name: 'Body Care' },
    { category_name: 'Hair Care' },
    { category_name: 'Shampoo' },
    { category_name: 'Conditioner' },
    { category_name: 'Makeup' },
    { category_name: 'Foundation' },
    { category_name: 'Lipstick' },
    { category_name: 'Mascara' },
    { category_name: 'Fragrance' },
    { category_name: 'Oral Care' },
    { category_name: 'Tools & Accessories' },
];

// Popular Brands
const popularBrands = [
    { brand_name: 'CeraVe' },
    { brand_name: 'The Ordinary' },
    { brand_name: 'Neutrogena' },
    { brand_name: 'La Roche-Posay' },
    { brand_name: 'Innisfree' },
    { brand_name: 'COSRX' },
    { brand_name: 'Paula\'s Choice' },
    { brand_name: 'Drunk Elephant' },
    { brand_name: 'SK-II' },
    { brand_name: 'Shiseido' },
    { brand_name: 'Tatcha' },
    { brand_name: 'Bioderma' },
    { brand_name: 'Clinique' },
    { brand_name: 'Estée Lauder' },
    { brand_name: 'COSME DECORTE' },
];

// Products with images in raw_attributes
const products = [
    {
        asin: 'B08H8B6W3L',
        title: 'CeraVe Moisturizing Cream | Body and Face Moisturizer for Dry Skin',
        brand: 'CeraVe',
        category: 'Moisturizers',
        image_url: 'https://m.media-amazon.com/images/I/61SQt5ZtC+L._AC_SX679_.jpg',
        price: 1899,
        features: ['With Hyaluronic Acid', 'Ceramides', 'MVE Technology', 'Fragrance Free']
    },
    {
        asin: 'B01M3XS4H3',
        title: 'The Ordinary Niacinamide 10% + Zinc 1%',
        brand: 'The Ordinary',
        category: 'Serums',
        image_url: 'https://m.media-amazon.com/images/I/51wXkgCg8IL._AC_SX679_.jpg',
        price: 690,
        features: ['High-Strength Vitamin', 'Reduces Blemishes', 'Pore-refining']
    },
    {
        asin: 'B0014M6666',
        title: 'Neutrogena Hydro Boost Water Gel',
        brand: 'Neutrogena',
        category: 'Moisturizers',
        image_url: 'https://m.media-amazon.com/images/I/71w6tJ8yNRL._AC_SX679_.jpg',
        price: 1740,
        features: ['Hyaluronic Acid', 'Oil-Free', 'Non-Comedogenic']
    },
    {
        asin: 'B07YZ47149',
        title: 'La Roche-Posay Toleriane Double Repair Face Moisturizer',
        brand: 'La Roche-Posay',
        category: 'Moisturizers',
        image_url: 'https://m.media-amazon.com/images/I/61h3N9f9bHL._AC_SX679_.jpg',
        price: 2299,
        features: ['Prebiotic Thermal Water', 'Niacinamide', 'Ceramide-3']
    },
    {
        asin: 'B07NDV9H5P',
        title: 'Innisfree Daily UV Defense Sunscreen SPF 36',
        brand: 'Innisfree',
        category: 'Sun Care',
        image_url: 'https://m.media-amazon.com/images/I/51a3kK2VvJL._AC_SX679_.jpg',
        price: 1600,
        features: ['Broad Spectrum SPF 36', 'Lightweight', 'No White Cast']
    },
    {
        asin: 'B097424266',
        title: 'COSRX Snail Mucin 96% Power Repairing Essence',
        brand: 'COSRX',
        category: 'Serums',
        image_url: 'https://m.media-amazon.com/images/I/61+y57VwJQL._AC_SX679_.jpg',
        price: 1450,
        features: ['96% Snail Secretion Filtrate', 'Hydrating', 'Repairing']
    }
];

async function seedAll() {
    console.log('🌱 Seeding Categories, Brands, and Products...\n');

    // 1. Seed Categories
    console.log('📁 Creating Categories...');
    const categoryMap = new Map();

    for (const cat of amazonCategories) {
        const { data, error } = await supabase.from('category')
            .upsert(cat, { onConflict: 'category_name' })
            .select('category_id')
            .single();

        if (error) {
            console.log(`  ❌ ${cat.category_name}: ${error.message}`);
        } else {
            categoryMap.set(cat.category_name, data.category_id);
            console.log(`  ✅ ${cat.category_name}`);
        }
    }

    // 2. Seed Brands
    console.log('\n🏷️ Creating Brands...');
    const brandMap = new Map();

    for (const brand of popularBrands) {
        const { data, error } = await supabase.from('brand')
            .upsert(brand, { onConflict: 'brand_name' })
            .select('brand_id')
            .single();

        if (error) {
            console.log(`  ❌ ${brand.brand_name}: ${error.message}`);
        } else {
            brandMap.set(brand.brand_name, data.brand_id);
            console.log(`  ✅ ${brand.brand_name}`);
        }
    }

    // 3. Insert Job Log
    console.log('\n📋 Creating Job Log...');
    const { error: jobErr } = await supabase.from('job').insert({
        job_id: crypto.randomUUID(),
        workflow_name: 'WF-1_Full_Import',
        status: 'SUCCESS',
        triggered_by: 'MANUAL',
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
        success_count: products.length,
        error_count: 0
    });
    if (jobErr) console.log(`  ❌ ${jobErr.message}`);
    else console.log('  ✅ Job created');

    // 4. Seed Products with all data
    console.log('\n📦 Creating Products...');

    for (const p of products) {
        const brand_id = brandMap.get(p.brand);
        const category_id = categoryMap.get(p.category);

        const { data: prod, error: prodErr } = await supabase.from('product').upsert({
            asin: p.asin,
            source_title: p.title,
            brand_id: brand_id,
            category_id: category_id,
            amazon_url: `https://www.amazon.com/dp/${p.asin}`,
            amazon_price_jpy: p.price,
            source_features: p.features,
            status: 'active',
            raw_attributes: { main_image_url: p.image_url },
            amazon_fetched_at: new Date().toISOString()
        }, { onConflict: 'asin' }).select('product_id').single();

        if (prodErr) {
            console.log(`  ❌ ${p.asin}: ${prodErr.message}`);
        } else {
            console.log(`  ✅ ${p.title.substring(0, 40)}...`);

            // Insert Translation
            await supabase.from('producttext').upsert({
                product_id: prod.product_id,
                lang_code: 'ja',
                title: `【日本語】${p.title}`,
                description: `Amazon.comから取得した${p.brand}の商品です。${p.features.join('、')}などの特徴があります。`
            }, { onConflict: 'product_id,lang_code' });
        }
    }

    console.log('\n🎉 Full Seeding Complete!');
    console.log(`   Categories: ${categoryMap.size}`);
    console.log(`   Brands: ${brandMap.size}`);
    console.log(`   Products: ${products.length}`);
}

seedAll();
