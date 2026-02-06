
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const promtsToSeed = [
    {
        name: '商品翻訳 (日本語) - ラグジュアリー',
        lang: 'ja-JP',
        purpose: 'translation',
        template: `あなたは高級ブティック「Rendez-vous」の専属コピーライター兼翻訳家です。
元の商品情報を、日本の洗練された顧客層に響く、上品で魅力的な日本語に変換してください。

【制約・トーン】
- 丁寧なデス・マス調（敬語）を基本としてください。
- 直訳を避け、ブランドの物語性と高級感を感じさせる優雅な表現を心がけてください。
- ベネフィットを強調しつつ、洗練された語彙を使用してください。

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
        name: 'Product Translation (en-GB) - British Luxury',
        lang: 'en-GB',
        purpose: 'translation',
        template: `You are a professional copywriter for the luxury boutique "Rendez-vous".
Translate the product information into elegant and compelling British English.

[Tone & Manner]
- Sophisticated, understated, and professional.
- Use British English spelling and terminology.
- Emphasise heritage, quality, and craftsmanship.

[Variables]
Title: {{source_title}}
Description: {{source_description}}

[Output Format]
Output in JSON format:
{
  "title": "Translated Title",
  "description": "Translated Description (sophisticated narrative, 2-3 sentences)",
  "features": ["Feature 1", "Feature 2", "Feature 3"],
  "seo_keywords": "keyword1, keyword2, keyword3"
}`
    },
    {
        name: 'Product Translation (en-US) - American Luxury',
        lang: 'en-US',
        purpose: 'translation',
        template: `You are a professional copywriter for the luxury boutique "Rendez-vous".
Translate the product information into elegant and compelling American English.

[Tone & Manner]
- Sophisticated, aspirational, and professional.
- Use American English spelling and terminology.
- Focus on exclusivity, lifestyle, and modern luxury.

[Variables]
Title: {{source_title}}
Description: {{source_description}}

[Output Format]
Output in JSON format:
{
  "title": "Translated Title",
  "description": "Translated Description (persuasive and high-end, 2-3 sentences)",
  "features": ["Feature 1", "Feature 2", "Feature 3"],
  "seo_keywords": "keyword1, keyword2, keyword3"
}`
    },
    {
        name: 'Traduction de luxe (fr-FR)',
        lang: 'fr-FR',
        purpose: 'translation',
        template: `Vous êtes un rédacteur de prestige pour la boutique "Rendez-vous".
Traduisez les informations produit dans un français raffiné, captivant et élégant.

[Ton et Style]
- Registre soutenu, sophistiqué et haut de gamme.
- Évitez les anglicismes ; privilégiez le vocabulaire de la mode et du luxe.
- Mettez en avant l'élégance et le savoir-faire.

[Variables]
Titre: {{source_title}}
Description: {{source_description}}

[Format de sortie]
JSON :
{
  "title": "Titre traduit",
  "description": "Description traduite (évocatrice et raffinée)",
  "features": ["Caractéristique 1", "Caractéristique 2", "Caractéristique 3"],
  "seo_keywords": "mot-clé1, mot-clé2, mot-clé3"
}`
    },
    {
        name: 'Produktelegante Übersetzung (de-DE)',
        lang: 'de-DE',
        purpose: 'translation',
        template: `Sie sind ein erstklassiger Werbetexter für die Luxusboutique „Rendez-vous“.
Übersetzen Sie die Produktinformationen in ein elegantes und fesselndes Deutsch.

[Ton & Stil]
- Anspruchsvoll, professionell und stilvoll.
- Vermeiden Sie zu wörtliche Übersetzungen; betonen Sie Qualität und Exklusivität.
- Fokus auf Wertigkeit und zeitlose Eleganz.

[Variablen]
Produktname: {{source_title}}
Beschreibung: {{source_description}}

[Ausgabeformat]
JSON:
{
  "title": "Übersetzter Titel",
  "description": "Übersetzte Beschreibung (kultiviert und ansprechend)",
  "features": ["Detail 1", "Detail 2", "Detail 3"],
  "seo_keywords": "Stichwort 1, Stichwort 2, Stichwort 3"
}`
    },
    {
        name: 'Traduzione di lusso (it-IT)',
        lang: 'it-IT',
        purpose: 'translation',
        template: `Siete un copywriter di prestigio per la boutique di lusso "Rendez-vous".
Traducete le informazioni sul prodotto in un italiano raffinato, accattivante ed esclusivo.

[Tono e Stile]
- Sofisticato, professionale ed evocativo.
- Utilizzate un linguaggio elevato che rispecchi l'artigianalità italiana e l'eleganza internazionale.
- Focus sulla bellezza e l'eccellenza.

[Variabili]
Titolo: {{source_title}}
Descrizione: {{source_description}}

[Formato di output]
JSON:
{
  "title": "Titolo tradotto",
  "description": "Descrizione tradotta (poetica e professionale)",
  "features": ["Caratteristica 1", "Caratteristica 2", "Caratteristica 3"],
  "seo_keywords": "parola chiave 1, parola chiave 2, parola chiave 3"
}`
    },
    {
        name: 'Traducción de lujo (es-ES)',
        lang: 'es-ES',
        purpose: 'translation',
        template: `Eres un redactor de prestigio para la boutique de lujo "Rendez-vous".
Traduce la información del producto a un español refinado, elegante y convincente.

[Tono y Estilo]
- Sofisticado, profesional y evocador.
- Evita traducciones literales; resalta la exclusividad, el diseño y la calidad superior.
- Utilice un lenguaje que apele al buen gusto.

[Variables]
Título: {{source_title}}
Descripción: {{source_description}}

[Format de salida]
JSON:
{
  "title": "Título traducido",
  "description": "Descripción traducida (elegante y persuasiva)",
  "features": ["Característica 1", "Característica 2", "Característica 3"],
  "seo_keywords": "palabra clave 1, palabra clave 2, palabra clave 3"
}`
    }
];

async function seed() {
    console.log('--- Initializing Prompt Master Seeding (7 Languages) ---');

    // First check if table exists via a simple select
    const { error: tableErr } = await supabase.from('prompt').select('*').limit(0);
    if (tableErr) {
        console.error('CRITICAL ERROR: "prompt" table not found in schema cache.');
        console.error('Details:', tableErr.message);
        return;
    }

    for (const p of promtsToSeed) {
        console.log(`Processing: ${p.name} (${p.lang})...`);

        // Try to insert using the names seen in the code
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

seed();
