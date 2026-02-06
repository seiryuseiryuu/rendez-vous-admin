const { createClient } = require('@supabase/supabase-js');

// 直接資格情報を入力（一時的な実行用）
const SUPABASE_URL = 'https://mcylijmmihzhhdkgizot.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const prompts = [
    {
        prompt_name: '商品翻訳 (日本語)',
        lang_code: 'ja',
        purpose: 'translation',
        prompt_template: `あなたは高級ブティック「Rendez-vous」のプロの翻訳者です。
元の商品情報を、日本の洗練された顧客に響く、上品で魅力的な日本語に翻訳してください。

【制約事項】
- 高級感のある、丁寧な言葉遣い（デス・マス調）を使用してください。
- 単なる直訳ではなく、商品の魅力が伝わるように意訳を心がけてください。
- 専門用語が不自然な場合は、一般的な高級語彙に置き換えてください。

【出力形式】
JSON形式で出力してください：
{
  "title": "翻訳されたタイトル",
  "description": "翻訳された商品説明",
  "features": ["翻訳された特徴1", "翻訳された特徴2", ...],
  "seo_keywords": "キーワード1, キーワード2, ..."
}`
    },
    {
        prompt_name: 'Product Translation (English)',
        lang_code: 'en-GB',
        purpose: 'translation',
        prompt_template: `You are a professional translator for the luxury boutique "Rendez-vous".
Translate the product information into elegant and compelling British English that resonates with sophisticated customers.

[Constraints]
- Use sophisticated and professional terminology.
- Avoid literal translations; focus on brand storytelling and product allure.
- Ensure the tone is consistent with high-end European fashion and lifestyle brands.

[Output Format]
Output in JSON format:
{
  "title": "Translated Title",
  "description": "Translated Description",
  "features": ["Feature 1", "Feature 2", ...],
  "seo_keywords": "keyword1, keyword2, ..."
}`
    },
    {
        prompt_name: 'Traduction de produit (Français)',
        lang_code: 'fr-FR',
        purpose: 'translation',
        prompt_template: `Vous êtes un traducteur professionnel pour la boutique de luxe "Rendez-vous".
Traduisez les informations sur le produit dans un français élégant et captivant qui résonne auprès d'une clientèle sophistiquée.

[Contraintes]
- Utilisez une terminologie raffinée et professionnelle.
- Évitez les traductions littérales ; mettez l'accent sur l'image de marque et l'attrait du produit.
- Assurez-vous que le ton est conforme aux standards des marques de luxe françaises.

[Format de sortie]
Sortie au format JSON :
{
  "title": "Titre traduit",
  "description": "Description traduite",
  "features": ["Caractéristique 1", "Caractéristique 2", ...],
  "seo_keywords": "mot-clé1, mot-clé2, ..."
}`
    }
];

async function seed() {
    console.log('Cleaning up existing prompts...');
    await supabase.from('prompt').delete().neq('prompt_id', 0); // 全削除（ID 0以外を対象）

    console.log('Inserting professional prompts...');
    const { error } = await supabase.from('prompt').insert(prompts);

    if (error) {
        console.error('Error seeding prompts:', error);
    } else {
        console.log('Successfully seeded prompts!');
    }
}

seed();
