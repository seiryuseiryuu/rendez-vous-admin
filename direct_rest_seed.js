const fetch = require('node-fetch');

const SUPABASE_URL = 'https://mcylijmmihzhhdkgizot.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const prompts = [
    {
        description: '商品翻訳 (日本語) - エレガント',
        lang_code: 'ja',
        purpose: 'translation',
        prompt_text: 'あなたは高級ブティック「Rendez-vous」の専属翻訳家です...\n(変数: {{source_title}}, {{source_description}})',
        is_active: true
    },
    {
        description: 'Product Translation (en-GB) - Luxury Tone',
        lang_code: 'en-GB',
        purpose: 'translation',
        prompt_text: 'You are a professional copywriter for the luxury boutique "Rendez-vous"...\n(Variables: {{source_title}}, {{source_description}})',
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

run();
