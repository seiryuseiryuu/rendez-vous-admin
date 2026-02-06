const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://mcylijmmihzhhdkgizot.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const allPrompts = [
    {
        name: '商品翻訳 (日本語) - エレガント',
        lang: 'ja-JP',
        purpose: 'translation',
        template: `あなたは高級ブティック「Rendez-vous」の専属翻訳家です。元の商品情報を、上品で魅力的な日本語に変換してください。
{ "title": "...", "description": "...", "features": [...], "seo_keywords": "..." }`
    },
    {
        name: 'Product Translation (en-GB) - Luxury',
        lang: 'en-GB',
        purpose: 'translation',
        template: `You are a professional copywriter for the luxury boutique "Rendez-vous". Translate into elegant British English.
{ "title": "...", "description": "...", "features": [...], "seo_keywords": "..." }`
    },
    {
        name: 'Product Translation (en-US) - Luxury',
        lang: 'en-US',
        purpose: 'translation',
        template: `You are a professional copywriter for the luxury boutique "Rendez-vous". Translate into elegant American English.
{ "title": "...", "description": "...", "features": [...], "seo_keywords": "..." }`
    },
    {
        name: 'Traduction de luxe (fr-FR)',
        lang: 'fr-FR',
        purpose: 'translation',
        template: `Vous êtes un traducteur de prestige pour la boutique "Rendez-vous". Traduisez en français raffiné.
{ "title": "...", "description": "...", "features": [...], "seo_keywords": "..." }`
    },
    {
        name: 'Produktelegante Übersetzung (de-DE)',
        lang: 'de-DE',
        purpose: 'translation',
        template: `Sie sind ein erstklassiger Übersetzer für die Luxusboutique „Rendez-vous“. Übersetzen Sie in elegantes Deutsch.
{ "title": "...", "description": "...", "features": [...], "seo_keywords": "..." }`
    },
    {
        name: 'Traduzione di lusso (it-IT)',
        lang: 'it-IT',
        purpose: 'translation',
        template: `Siete un traduttore di prestigio per la boutique di lusso "Rendez-vous". Traducete in italiano raffinato.
{ "title": "...", "description": "...", "features": [...], "seo_keywords": "..." }`
    },
    {
        name: 'Traducción de lujo (es-ES)',
        lang: 'es-ES',
        purpose: 'translation',
        template: `Eres un traductor de prestigio para la boutique de lujo "Rendez-vous". Traduce a un español refinado.
{ "title": "...", "description": "...", "features": [...], "seo_keywords": "..." }`
    }
];

async function seed() {
    console.log('--- Seeding All Professional Prompts ---');

    // Clear first to avoid ghost data
    await supabase.from('prompt').delete().neq('is_active', false);

    for (const p of allPrompts) {
        console.log(`Inserting ${p.name} (${p.lang})...`);
        const { error } = await supabase.from('prompt').insert([{
            description: p.name,
            lang_code: p.lang,
            purpose: p.purpose,
            prompt_text: p.template,
            is_active: true,
            updated_at: new Date().toISOString()
        }]);

        if (error) console.error(`Failed ${p.lang}:`, error.message);
    }

    console.log('--- Seeding Completed ---');
}

seed().catch(console.error);
