const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function syncHierarchy() {
    console.log('🔄 Synchronizing Category Hierarchy...');

    // 1. Get all AMAZON categories
    const { data: categories, error } = await supabase
        .from('category')
        .select('*')
        .eq('source_type', 'AMAZON');

    if (error) {
        console.error('❌ Error fetching categories:', error.message);
        return;
    }

    const catMap = new Map();
    categories.forEach(c => catMap.set(c.category_name, c.category_id));

    // Helper to find or create ID (though they should exist)
    const getCatId = (name) => catMap.get(name);

    // Define Hierarchy
    const hierarchy = [
        { name: 'Beauty & Personal Care', level: 0, parent: null },

        { name: 'Skin Care', level: 1, parent: 'Beauty & Personal Care' },
        { name: 'Face', level: 2, parent: 'Skin Care' },
        { name: 'Moisturizers', level: 3, parent: 'Face' },
        { name: 'Serums', level: 3, parent: 'Face' },
        { name: 'Cleansers', level: 3, parent: 'Face' },
        { name: 'Sun Care', level: 2, parent: 'Skin Care' },
        { name: 'Body Care', level: 2, parent: 'Skin Care' },

        { name: 'Hair Care', level: 1, parent: 'Beauty & Personal Care' },
        { name: 'Shampoo', level: 2, parent: 'Hair Care' },
        { name: 'Conditioner', level: 2, parent: 'Hair Care' },

        { name: 'Makeup', level: 1, parent: 'Beauty & Personal Care' },
        { name: 'Foundation', level: 2, parent: 'Makeup' },
        { name: 'Lipstick', level: 2, parent: 'Makeup' },
        { name: 'Mascara', level: 2, parent: 'Makeup' },

        { name: 'Fragrance', level: 1, parent: 'Beauty & Personal Care' },
        { name: 'Oral Care', level: 1, parent: 'Beauty & Personal Care' },
        { name: 'Tools & Accessories', level: 1, parent: 'Beauty & Personal Care' }
    ];

    for (const item of hierarchy) {
        const catId = getCatId(item.name);
        if (!catId) {
            console.log(`⚠️ Category not found: ${item.name}`);
            continue;
        }

        const parentId = item.parent ? getCatId(item.parent) : null;

        const { error: updateError } = await supabase
            .from('category')
            .update({
                level: item.level,
                parent_category_id: parentId,
                updated_at: new Date().toISOString()
            })
            .eq('category_id', catId);

        if (updateError) {
            console.error(`❌ Failed to update ${item.name}:`, updateError.message);
        } else {
            console.log(`✅ Updated ${item.name} (Lvl ${item.level})`);
        }
    }

    console.log('\n🎉 Category Hierarchy Sync Complete!');
}

syncHierarchy();
