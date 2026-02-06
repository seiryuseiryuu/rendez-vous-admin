
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const genericPrompts = [
    {
        name: '商品翻訳 (日本語) - 標準',
        lang: 'ja-JP',
        purpose: 'translation',
        template: `あなたはプロの翻訳家兼コピーライターです。
元の商品情報を、自然で分かりやすい日本語に変換してください。

【制約・トーン】
- 標準的なデス・マス調（丁寧語）を使用してください。
- ターゲット層を限定せず、汎用的かつ魅力的な表現を心がけてください。
- 商品の特徴を正確に伝え、読み手が内容を把握しやすい構成にしてください。

【変数】
商品名: {{source_title}}
商品説明: {{source_description}}

【出力形式】
JSON形式で出力してください：
{
  "title": "翻訳されたタイトル",
  "description": "翻訳された商品説明（150-300文字程度）",
  "features": ["特徴1", "特徴2", "特徴3"],
  "seo_keywords": "キーワード1, キーワード2, キーワード3"
}`
    },
    {
        name: 'Product Translation (en-GB) - Standard',
        lang: 'en-GB',
        purpose: 'translation',
        template: `You are a professional translator and copywriter.
Translate the product information into natural and clear British English.

[Tone & Manner]
- Professional, clear, and informative.
- Use British English spelling and terminology.
- Ensure the tone is versatile and suitable for a wide range of customers.

[Variables]
Title: {{source_title}}
Description: {{source_description}}

[Output Format]
Output in JSON format:
{
  "title": "Translated Title",
  "description": "Translated Description (informative and engaging, 2-3 sentences)",
  "features": ["Feature 1", "Feature 2", "Feature 3"],
  "seo_keywords": "keyword1, keyword2, keyword3"
}`
    },
    {
        name: 'Product Translation (en-US) - Standard',
        lang: 'en-US',
        purpose: 'translation',
        template: `You are a professional translator and copywriter.
Translate the product information into natural and clear American English.

[Tone & Manner]
- Professional, clear, and informative.
- Use American English spelling and terminology.
- Ensure the tone is versatile and suitable for a wide range of customers.

[Variables]
Title: {{source_title}}
Description: {{source_description}}

[Output Format]
Output in JSON format:
{
  "title": "Translated Title",
  "description": "Translated Description (informative and engaging, 2-3 sentences)",
  "features": ["Feature 1", "Feature 2", "Feature 3"],
  "seo_keywords": "keyword1, keyword2, keyword3"
}`
    },
    {
        name: 'Traduction (fr-FR) - Standard',
        lang: 'fr-FR',
        purpose: 'translation',
        template: `Vous êtes un traducteur et rédacteur professionnel.
Traduisez les informations produit dans un français naturel et clair.

[Ton et Style]
- Professionnel, clair et informatif.
- Utilisez un ton polyvalent adapté à un large éventail de clients.
- Assurez-vous que la description est fluide et captivante.

[Variables]
Titre: {{source_title}}
Description: {{source_description}}

[Format de sortie]
JSON :
{
  "title": "Titre traduit",
  "description": "Description traduite (informative et engageante)",
  "features": ["Caractéristique 1", "Caractéristique 2", "Caractéristique 3"],
  "seo_keywords": "mot-clé1, mot-clé2, mot-clé3"
}`
    },
    {
        name: 'Standard-Übersetzung (de-DE)',
        lang: 'de-DE',
        purpose: 'translation',
        template: `Sie sind ein professioneller Übersetzer und Texter.
Übersetzen Sie die Produktinformationen in ein natürliches und klares Deutsch.

[Ton & Stil]
- Professionell, klar und informativ.
- Verwenden Sie einen vielseitigen Ton, der für eine breite Palette von Kunden geeignet ist.
- Stellen Sie sicher, dass die Beschreibung flüssig und ansprechend ist.

[Variablen]
Produktname: {{source_title}}
Beschreibung: {{source_description}}

[Ausgabeformat]
JSON:
{
  "title": "Übersetzter Titel",
  "description": "Übersetzte Beschreibung (informativ und ansprechend)",
  "features": ["Detail 1", "Detail 2", "Detail 3"],
  "seo_keywords": "Stichwort 1, Stichwort 2, Stichwort 3"
}`
    },
    {
        name: 'Traduzione (it-IT) - Standard',
        lang: 'it-IT',
        purpose: 'translation',
        template: `Siete un traduttore e copywriter professionista.
Traducete le informazioni sul prodotto in un italiano naturale e chiaro.

[Tono e Stile]
- Professionale, chiaro e informativo.
- Utilizzate un tono versatile adatto a una vasta gamma di clienti.
- Assicuratevi che la descrizione sia fluida e accattivante.

[Variabili]
Titolo: {{source_title}}
Descrizione: {{source_description}}

[Formato di output]
JSON:
{
  "title": "Titolo tradotto",
  "description": "Descrizione tradotta (informativa e coinvolgente)",
  "features": ["Caratteristica 1", "Caratteristica 2", "Caratteristica 3"],
  "seo_keywords": "parola chiave 1, parola chiave 2, parola chiave 3"
}`
    },
    {
        name: 'Traducción (es-ES) - Estándar',
        lang: 'es-ES',
        purpose: 'translation',
        template: `Eres un traductor y redactor profesional.
Traduce la información del producto a un español natural y claro.

[Tono y Estilo]
- Profesional, claro e informativo.
- Utiliza un tono versátil adecuado para una amplia gama de clientes.
- Asegúrate de que la descripción sea fluida y convincente.

[Variables]
Título: {{source_title}}
Descripción: {{source_description}}

[Format de salida]
JSON:
{
  "title": "Título traducido",
  "description": "Descripción traducida (informativa y convincente)",
  "features": ["Característica 1", "Característica 2", "Característica 3"],
  "seo_keywords": "palabra clave 1, palabra clave 2, palabra clave 3"
}`
    }
];

async function seed() {
    console.log('--- Initializing Prompt Master Seeding (7 Languages - Generic) ---');

    // Delete existing prompts first to ensure a clean state
    console.log('Cleaning up existing prompts...');
    const { error: delErr } = await supabase.from('prompt').delete().neq('prompt_id', 0);
    if (delErr) {
        console.error('Delete Error (might be empty):', delErr.message);
    }

    for (const p of genericPrompts) {
        console.log(`Processing: ${p.name} (${p.lang})...`);

        // Try insert with prompt_name/prompt_template
        const { error } = await supabase.from('prompt').insert([{
            prompt_name: p.name,
            prompt_template: p.template,
            lang_code: p.lang,
            purpose: p.purpose,
            is_active: true,
            updated_at: new Date().toISOString()
        }]);

        if (error) {
            console.error(`Error seeding ${p.lang}:`, error.message);
            console.log('Attempting fallback column names (description/prompt_text)...');

            const { error: fallbackErr } = await supabase.from('prompt').insert([{
                description: p.name,
                prompt_text: p.template,
                lang_code: p.lang,
                purpose: p.purpose,
                is_active: true,
                updated_at: new Date().toISOString()
            }]);

            if (fallbackErr) {
                console.error(`Fallback failed for ${p.lang}:`, fallbackErr.message);
            } else {
                console.log(`Successfully seeded ${p.lang} via fallback`);
            }
        } else {
            console.log(`Successfully seeded ${p.lang}`);
        }
    }

    console.log('--- Seeding Process Completed ---');
}

seed().catch(err => {
    console.error('Fatal Seeding Error:', err.message);
    process.exit(1);
});
