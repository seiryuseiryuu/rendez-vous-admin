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
    console.log('--- Starting Robust Prompt Seeding (Fixed) ---');

    console.log('Cleaning up existing prompts...');
    const { error: delErr } = await supabase.from('prompt').delete().neq('prompt_id', 0);

    for (const p of professionalPrompts) {
        let payload = {
            lang_code: p.lang,
            purpose: p.purpose,
            is_active: true,
            updated_at: new Date().toISOString()
        };

        // Attempt ALL column names to be absolutely sure
        const { error } = await supabase.from('prompt').insert([{
            ...payload,
            prompt_name: p.name,
            description: p.name,
            prompt_template: p.template,
            prompt_text: p.template
        }]);

        if (error) {
            console.error(`ERROR for ${p.name}:`, error.message);
        } else {
            console.log(`SUCCESS for ${p.name}`);
        }
    }

    console.log('--- Seeding Completed ---');
}

seed().catch(console.error);
