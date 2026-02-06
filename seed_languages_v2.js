
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Using the Japanese names as the primary "lang_name" since the user and UI seem Japanese-focused (based on Minutes).
// Or should I use English? The minutes showed "イギリス英語", "フランス語".
// I'll use the Japanese name for `lang_name` to match the user's apparent preference in the minutes.
const languages = [
    { code: 'ja-JP', name: '日本語' },
    { code: 'en-US', name: '英語 (米国)' },
    { code: 'en-GB', name: '英語 (英国)' },
    { code: 'fr-FR', name: 'フランス語' },
    { code: 'de-DE', name: 'ドイツ語' },
    { code: 'it-IT', name: 'イタリア語' },
    { code: 'es-ES', name: 'スペイン語' },
    { code: 'pt-PT', name: 'ポルトガル語' },
    { code: 'nl-NL', name: 'オランダ語' },
    { code: 'pl-PL', name: 'ポーランド語' },
    { code: 'sv-SE', name: 'スウェーデン語' },
    { code: 'da-DK', name: 'デンマーク語' },
    { code: 'no-NO', name: 'ノルウェー語' },
    { code: 'fi-FI', name: 'フィンランド語' },
    { code: 'ru-RU', name: 'ロシア語' },
    { code: 'zh-CN', name: '中国語 (簡体字)' },
    { code: 'zh-TW', name: '中国語 (繁体字)' },
    { code: 'ko-KR', name: '韓国語' },
    { code: 'tr-TR', name: 'トルコ語' },
    { code: 'ar-SA', name: 'アラビア語' },
    { code: 'hi-IN', name: 'ヒンディー語' },
    { code: 'th-TH', name: 'タイ語' }
];

async function seedLanguages() {
    console.log('🌍 Seeding Languages (Correction)...\n');

    for (const l of languages) {
        const payload = {
            lang_code: l.code,
            lang_name: l.name,
            is_active: true
        };

        const { error } = await supabase.from('language').upsert(payload, { onConflict: 'lang_code' });

        if (error) {
            console.log(`  ❌ ${l.name}: ${error.message}`);
        } else {
            console.log(`  ✅ ${l.name}`);
        }
    }
}

seedLanguages();
