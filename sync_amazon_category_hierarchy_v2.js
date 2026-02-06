const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const hierarchy = [
    { name: 'Beauty & Personal Care', level: 0, parent: null },

    // Skin Care
    { name: 'Skin Care', level: 1, parent: 'Beauty & Personal Care' },
    { name: 'Face', level: 2, parent: 'Skin Care' },
    { name: 'Cleansers', level: 3, parent: 'Face' },
    { name: 'Moisturizers', level: 3, parent: 'Face' },
    { name: 'Serums', level: 3, parent: 'Face' },
    { name: 'Toners', level: 3, parent: 'Face' },
    { name: 'Eye Care', level: 3, parent: 'Face' },
    { name: 'Lip Care', level: 3, parent: 'Face' },
    { name: 'Masks', level: 3, parent: 'Face' },
    { name: 'Body', level: 2, parent: 'Skin Care' },
    { name: 'Body Cleansers', level: 3, parent: 'Body' },
    { name: 'Body Moisturizers', level: 3, parent: 'Body' },
    { name: 'Scrubs', level: 3, parent: 'Body' },
    { name: 'Sun Care', level: 3, parent: 'Body' },
    { name: 'Hand & Foot Care', level: 3, parent: 'Body' },

    // Hair Care
    { name: 'Hair Care', level: 1, parent: 'Beauty & Personal Care' },
    { name: 'Shampoo & Conditioner', level: 2, parent: 'Hair Care' },
    { name: 'Shampoo', level: 3, parent: 'Shampoo & Conditioner' },
    { name: 'Conditioner', level: 3, parent: 'Shampoo & Conditioner' },
    { name: '2-in-1', level: 3, parent: 'Shampoo & Conditioner' },
    { name: 'Sets', level: 3, parent: 'Shampoo & Conditioner' },
    { name: 'Styling Products', level: 2, parent: 'Hair Care' },
    { name: 'Hairspray', level: 3, parent: 'Styling Products' },
    { name: 'Gels', level: 3, parent: 'Styling Products' },
    { name: 'Mousses', level: 3, parent: 'Styling Products' },
    { name: 'Oils & Serums', level: 3, parent: 'Styling Products' },
    { name: 'Coloring', level: 2, parent: 'Hair Care' },
    { name: 'Hair Color', level: 3, parent: 'Coloring' },
    { name: 'Bleach', level: 3, parent: 'Coloring' },

    // Makeup
    { name: 'Makeup', level: 1, parent: 'Beauty & Personal Care' },
    { name: 'Makeup Face', level: 2, parent: 'Makeup' },
    { name: 'Foundation', level: 3, parent: 'Makeup Face' },
    { name: 'Concealer', level: 3, parent: 'Makeup Face' },
    { name: 'Powder', level: 3, parent: 'Makeup Face' },
    { name: 'Primer', level: 3, parent: 'Makeup Face' },
    { name: 'Blush', level: 3, parent: 'Makeup Face' },
    { name: 'Eyes', level: 2, parent: 'Makeup' },
    { name: 'Mascara', level: 3, parent: 'Eyes' },
    { name: 'Eyeliner', level: 3, parent: 'Eyes' },
    { name: 'Eyeshadow', level: 3, parent: 'Eyes' },
    { name: 'Eyebrow', level: 3, parent: 'Eyes' },
    { name: 'Lips', level: 2, parent: 'Makeup' },
    { name: 'Lipstick', level: 3, parent: 'Lips' },
    { name: 'Lip Gloss', level: 3, parent: 'Lips' },
    { name: 'Lip Liner', level: 3, parent: 'Lips' },
    { name: 'Lip Balm', level: 3, parent: 'Lips' },

    // Fragrance
    { name: 'Fragrance', level: 1, parent: 'Beauty & Personal Care' },
    { name: "Women's Fragrance", level: 2, parent: 'Fragrance' },
    { name: 'Eau de Parfum', level: 3, parent: "Women's Fragrance" },
    { name: 'Eau de Toilette', level: 3, parent: "Women's Fragrance" },
    { name: "Men's Fragrance", level: 2, parent: 'Fragrance' },
    { name: 'Cologne', level: 3, parent: "Men's Fragrance" },
    { name: 'After Shave', level: 3, parent: "Men's Fragrance" },

    // Oral Care
    { name: 'Oral Care', level: 1, parent: 'Beauty & Personal Care' },
    { name: 'Teeth', level: 2, parent: 'Oral Care' },
    { name: 'Toothbrush', level: 3, parent: 'Teeth' },
    { name: 'Toothpaste', level: 3, parent: 'Teeth' },
    { name: 'Mouthwash', level: 3, parent: 'Teeth' },
    { name: 'Whitening', level: 3, parent: 'Teeth' },

    // Tools & Accessories
    { name: 'Tools & Accessories', level: 1, parent: 'Beauty & Personal Care' },
    { name: 'Makeup Tools', level: 2, parent: 'Tools & Accessories' },
    { name: 'Brushes', level: 3, parent: 'Makeup Tools' },
    { name: 'Sponges', level: 3, parent: 'Makeup Tools' },
    { name: 'Mirrors', level: 3, parent: 'Makeup Tools' },
    { name: 'Hair Tools', level: 2, parent: 'Tools & Accessories' },
    { name: 'Dryers', level: 3, parent: 'Hair Tools' },
    { name: 'Irons', level: 3, parent: 'Hair Tools' },
    { name: 'Hair Brushes', level: 3, parent: 'Hair Tools' }
];

async function sync() {
    console.log('🚀 Starting Expanded Category Sync...');
    const catMap = new Map();

    // 1. Fetch current categories
    const { data: existing } = await supabase.from('category').select('*');
    existing.forEach(c => catMap.set(c.category_name, c.category_id));

    // 2. Iterate and upsert
    for (const item of hierarchy) {
        // Ensure parent exists first if not root
        let parentId = null;
        if (item.parent) {
            parentId = catMap.get(item.parent);
            if (!parentId) {
                console.log(`⚠️ Parent ${item.parent} not found yet, skipping ${item.name} for this pass or ensure order is correct.`);
                continue;
            }
        }

        const { data: upserted, error } = await supabase.from('category').upsert({
            category_name: item.name,
            level: item.level,
            parent_category_id: parentId,
            source_type: 'AMAZON',
            updated_at: new Date().toISOString()
        }, { onConflict: 'category_name' }).select('category_id').single();

        if (error) {
            console.error(`❌ Error upserting ${item.name}:`, error.message);
        } else {
            catMap.set(item.name, upserted.category_id);
            console.log(`✅ ${item.name} (Lvl ${item.level}) linked to ${item.parent || 'Root'}`);
        }
    }
    console.log('🎉 Expanded Category Sync Complete!');
}

sync();
