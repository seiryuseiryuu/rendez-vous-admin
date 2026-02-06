
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const languages = [
    { code: 'ja-JP', name: 'Japanese', name_ja: '日本語' },
    { code: 'en-US', name: 'English (US)', name_ja: '英語 (米国)' },
    { code: 'en-GB', name: 'English (UK)', name_ja: '英語 (英国)' },
    { code: 'fr-FR', name: 'French', name_ja: 'フランス語' },
    { code: 'de-DE', name: 'German', name_ja: 'ドイツ語' },
    { code: 'it-IT', name: 'Italian', name_ja: 'イタリア語' },
    { code: 'es-ES', name: 'Spanish', name_ja: 'スペイン語' },
    { code: 'pt-PT', name: 'Portuguese', name_ja: 'ポルトガル語' },
    { code: 'nl-NL', name: 'Dutch', name_ja: 'オランダ語' },
    { code: 'pl-PL', name: 'Polish', name_ja: 'ポーランド語' },
    { code: 'sv-SE', name: 'Swedish', name_ja: 'スウェーデン語' },
    { code: 'da-DK', name: 'Danish', name_ja: 'デンマーク語' },
    { code: 'no-NO', name: 'Norwegian', name_ja: 'ノルウェー語' },
    { code: 'fi-FI', name: 'Finnish', name_ja: 'フィンランド語' },
    { code: 'ru-RU', name: 'Russian', name_ja: 'ロシア語' },
    { code: 'zh-CN', name: 'Chinese (Simplified)', name_ja: '中国語 (簡体字)' },
    { code: 'zh-TW', name: 'Chinese (Traditional)', name_ja: '中国語 (繁体字)' },
    { code: 'ko-KR', name: 'Korean', name_ja: '韓国語' },
    { code: 'tr-TR', name: 'Turkish', name_ja: 'トルコ語' },
    { code: 'ar-SA', name: 'Arabic', name_ja: 'アラビア語' },
    { code: 'hi-IN', name: 'Hindi', name_ja: 'ヒンディー語' },
    { code: 'th-TH', name: 'Thai', name_ja: 'タイ語' }
];

async function seedLanguages() {
    console.log('🌍 Seeding Languages...');

    // First, check table columns to map correctly
    // We saw 'lang_code' in previous inspection, but seed script used 'code'.
    // Let's force 'lang_code' and 'name_en' / 'name_ja' based on previous inference.
    // Wait, previous inspection: `null value in column "lang_code"`

    for (const l of languages) {
        const payload = {
            lang_code: l.code,
            name_en: l.name,
            name_ja: l.name_ja,
            is_active: true
        };

        const { error } = await supabase.from('language').upsert(payload, { onConflict: 'lang_code' });

        if (error) {
            console.log(`  ❌ ${l.code}: ${error.message}`);
        } else {
            console.log(`  ✅ ${l.code}`);
        }
    }
}

seedLanguages();
