const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const conditions = [
    {
        domain: '.jp',
        main_category: 'ビューティー',
        sub_category: 'スキンケア 化粧水',
        price_min_jpy: 1000,
        price_max_jpy: 30000,
        weight_max_g: 1500,
        priority: 20,
        is_active: true
    },
    {
        domain: '.jp',
        main_category: 'ビューティー',
        sub_category: 'スキンケア 美容液',
        price_min_jpy: 2000,
        price_max_jpy: 50000,
        weight_max_g: 1000,
        priority: 20,
        is_active: true
    },
    {
        domain: '.jp',
        main_category: 'ビューティー',
        sub_category: 'ヘアケア シャンプー',
        price_min_jpy: 1500,
        price_max_jpy: 20000,
        weight_max_g: 2000,
        priority: 15,
        is_active: true
    },
    {
        domain: '.jp',
        main_category: 'ビューティー',
        sub_category: 'ヘアケア トリートメント',
        price_min_jpy: 1500,
        price_max_jpy: 20000,
        weight_max_g: 2000,
        priority: 15,
        is_active: true
    },
    {
        domain: '.jp',
        main_category: 'ビューティー',
        sub_category: 'ヘアケア ヘアオイル',
        price_min_jpy: 1500,
        price_max_jpy: 15000,
        weight_max_g: 1000,
        priority: 15,
        is_active: true
    },
    {
        domain: '.jp',
        main_category: 'ビューティー',
        sub_category: 'ボディケア ボディソープ',
        price_min_jpy: 1000,
        price_max_jpy: 15000,
        weight_max_g: 2000,
        priority: 10,
        is_active: true
    },
    {
        domain: '.jp',
        main_category: 'ビューティー',
        sub_category: 'メイクアップ ファンデーション',
        price_min_jpy: 2000,
        price_max_jpy: 20000,
        weight_max_g: 800,
        priority: 10,
        is_active: true
    },
    {
        domain: '.jp',
        main_category: 'ビューティー',
        sub_category: 'メイクアップ リップ',
        price_min_jpy: 1500,
        price_max_jpy: 10000,
        weight_max_g: 500,
        priority: 10,
        is_active: true
    }
];

async function seedConditions() {
    console.log('Seeding beauty search conditions...');

    // Optional: Clear existing ones if needed, but here we just insert
    // const { error: deleteError } = await supabase.from('searchcondition').delete().neq('search_id', 0);

    const { data, error } = await supabase
        .from('searchcondition')
        .insert(conditions)
        .select();

    if (error) {
        console.error('Error seeding conditions:', error.message);
    } else {
        console.log(`Successfully added ${data.length} search conditions.`);
    }
}

seedConditions();
