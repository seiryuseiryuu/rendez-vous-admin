const SUPABASE_URL = 'https://mcylijmmihzhhdkgizot.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const prompts = [
    {
        description: '商品翻訳 (日本語) - エレガント',
        lang_code: 'ja',
        purpose: 'translation',
        prompt_text: `あなたは高級ブティック「Rendez-vous」の専属翻訳家です。
元の商品情報を、日本の洗練された顧客に響く、上品で魅力的な日本語に変換してください。

【制約・トーン】
- 丁寧なデス・マス調（敬語）を基本としてください。
- 直訳を避け、ブランドの物語性を感じさせる優雅な表現を心がけてください。
- 海外の高級ファッション・ライフスタイル誌のような文体。

【変数】
商品名: {{source_title}}
商品説明: {{source_description}}

【出力形式】
JSON形式で出力してください：
{
  "title": "翻訳されたタイトル",
  "description": "翻訳された商品説明",
  "features": ["特徴1", "特徴2"],
  "seo_keywords": "キーワード1, キーワード2"
}`,
        is_active: true
    },
    {
        description: 'Product Translation (en-GB) - Luxury Tone',
        lang_code: 'en-GB',
        purpose: 'translation',
        prompt_text: `You are a professional copywriter for the luxury boutique "Rendez-vous".
Translate the product information into elegant and compelling British English.

[Tone & Manner]
- Sophisticated, professional, and evocative.
- Use British English spelling.

[Variables]
Title: {{source_title}}
Description: {{source_description}}

[Output Format]
Output in JSON:
{
  "title": "Translated Title",
  "description": "Translated Description",
  "features": ["Feature 1", "Feature 2"],
  "seo_keywords": "keyword1, keyword2"
}`,
        is_active: true
    }
];

async function run() {
    console.log('Sending direct REST POST...');
    const res = await fetch(`${SUPABASE_URL}/rest/v1/prompt`, {
        method: 'POST',
        headers: {
            'apikey': SUPABASE_SERVICE_KEY,
            'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
        },
        body: JSON.stringify(prompts)
    });

    const text = await res.text();
    console.log('Status:', res.status);
    console.log('Response:', text);
}

run().catch(console.error);
