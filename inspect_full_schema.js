
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function inspect() {
    console.log('Inspecting ProductImage Table...');
    const { data: images, error: imgErr } = await supabase.from('productimage').select('*').limit(1);
    if (imgErr) {
        console.log('ProductImage Error:', imgErr.message);
    } else if (images && images.length > 0) {
        console.log('ProductImage Columns:', Object.keys(images[0]));
    } else {
        console.log('ProductImage table empty');
        // Try to get column info by inserting dummy and checking error
        const { error: testErr } = await supabase.from('productimage').insert({ product_id: 0 });
        if (testErr) console.log('ProductImage test insert error:', testErr.message);
    }

    console.log('\nInspecting Category Table...');
    const { data: cats, error: catErr } = await supabase.from('category').select('*').limit(5);
    if (catErr) {
        console.log('Category Error:', catErr.message);
    } else if (cats && cats.length > 0) {
        console.log('Category Columns:', Object.keys(cats[0]));
        console.log('Sample Categories:', cats.map(c => c.name_en || c.name));
    } else {
        console.log('Category table empty');
    }

    console.log('\nInspecting Brand Table...');
    const { data: brands } = await supabase.from('brand').select('*').limit(5);
    if (brands && brands.length > 0) {
        console.log('Brand Columns:', Object.keys(brands[0]));
        console.log('Sample Brands:', brands.map(b => b.name_en || b.name));
    }
}

inspect();
