const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://mcylijmmihzhhdkgizot.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const professionalPrompts = [
    {
        name: '商品翻訳 (日本語) - エレガント',
        lang: 'ja',
        purpose: 'translation',
        template: `あなたは高級ブティック「Rendez-vous」の専属翻訳家です。
元の商品情報を、日本の洗練された顧客に響く、上品で魅力的な日本語に変換してください。

【制約・トーン】
- 丁寧なデス・マス調（敬語）を基本としてください。
- 直訳を避け、ブランドの物語性を感じさせる優雅な表現を心がけてください。
- 海外の高級ファッション・ライフスタイル誌のような文体。

【変数】
言語: {{language}} ({{lang_code}})
商品名: {{source_title}}
商品説明: {{source_description}}

【出力形式】
JSON形式で出力してください：
{
  "title": "翻訳されたタイトル",
  "description": "翻訳された商品説明（150-200文字程度）",
  "features": ["特徴1", "特徴2", ...],
  "seo_keywords": "キーワード1, キーワード2, ..."
}`
    },
    {
        name: 'Product Translation (en-GB) - Luxury Tone',
        lang: 'en-GB',
        purpose: 'translation',
        template: `You are a professional copywriter for the luxury boutique "Rendez-vous".
Translate the product information into elegant and compelling British English.

[Tone & Manner]
- Sophisticated, professional, and evocative.
- Use British English spelling and terminology.
- Focus on the heritage and quality of the craftsmanship.

[Variables]
Language: {{language}} ({{lang_code}})

[Output Format]
Output in JSON format:
{
  "title": "Translated Title",
  "description": "Translated Description (approx 3 sentences)",
  "features": ["Feature 1", "Feature 2", ...],
  "seo_keywords": "keyword1, keyword2, ..."
}`
    },
    {
        name: 'Traduction de luxe (fr-FR)',
        lang: 'fr-FR',
        purpose: 'translation',
        template: `Vous êtes un traducteur de prestige pour la boutique "Rendez-vous".
Traduisez les informations produit dans un français raffiné et captivant.

[Ton et Style]
- Registre soutenu, élégant et professionnel.
- Évitez les anglicismes et les tournures trop littérales.
- Mettez en avant le raffinement et l'exclusivité du produit.

[Format de sortie]
JSON :
{
  "title": "Titre",
  "description": "Description",
  "features": ["Caractéristique 1", ...],
  "seo_keywords": "mot1, mot2, ..."
}`
    }
];

async function seed() {
    console.log('--- Starting Robust Prompt Seeding ---');

    // 1. Ensure Language table has codes
    console.log('Checking languages...');
    const langCodes = ['ja', 'en-GB', 'fr-FR'];
    for (const code of langCodes) {
        await supabase.from('Language').upsert({ lang_code: code, is_active: true }, { onConflict: 'lang_code' });
    }

    // 2. Clear existing prompts
    console.log('Cleaning up existing prompts...');
    const { error: delErr } = await supabase.from('prompt').delete().neq('prompt_id', 0);
    if (delErr) console.warn('Delete warning (might be empty):', delErr.message);

    // 3. Insert professional prompts with fallback column names
    console.log('Inserting professional prompts...');
    for (const p of professionalPrompts) {
        let payload = {
            lang_code: p.lang,
            purpose: p.purpose,
            is_active: true,
            updated_at: new Date().toISOString()
        };

        // Try insert with primary choice
        try {
            const { error } = await supabase.from('prompt').insert([{
                ...payload,
                prompt_name: p.name,
                prompt_template: p.template
            }]);
            if (!error) {
                console.log(`Success: ${p.name}`);
                continue;
            }
            console.warn(`Primary choice failed for ${p.name}: ${error.message}. Trying fallback...`);
        } catch (e) {
            console.warn(`Exception for ${p.name}. Trying fallback...`);
        }

        // Try fallback (description/prompt_text)
        try {
            const { error } = await supabase.from('prompt').insert([{
                ...payload,
                description: p.name,
                prompt_text: p.template
            }]);
            if (error) {
                console.error(`FAILED: ${p.name} - Both primary and fallback failed: ${error.message}`);
            } else {
                console.log(`Success (Fallback): ${p.name}`);
            }
        } catch (e) {
            console.error(`ERROR: ${p.name} - ${e.message}`);
        }
    }

    console.log('--- Seeding Completed ---');
}

seed();
