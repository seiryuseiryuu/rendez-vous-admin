const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://mcylijmmihzhhdkgizot.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const professionalPrompts = [
    {
        name: 'Produktelegante Übersetzung (de-DE)',
        lang: 'de-DE',
        purpose: 'translation',
        template: `Sie sind ein erstklassiger Übersetzer für die Luxusboutique „Rendez-vous“.
Übersetzen Sie die Produktinformationen in ein elegantes und fesselndes Deutsch.

[Ton & Stil]
- Anspruchsvoll, professionell und evokativ.
- Vermeiden Sie zu wörtliche Übersetzungen; betonen Sie Qualität und Exklusivität.

[Variablen]
Produktname: {{source_title}}
Beschreibung: {{source_description}}

[Ausgabeformat]
JSON:
{
  "title": "Übersetzter Titel",
  "description": "Übersetzte Beschreibung",
  "features": ["Detail 1", "Detail 2"],
  "seo_keywords": "Stichwort 1, Stichwort 2"
}`
    },
    {
        name: 'Traduzione di lusso (it-IT)',
        lang: 'it-IT',
        purpose: 'translation',
        template: `Siete un traduttore di prestigio per la boutique di lusso "Rendez-vous".
Traducete le informazioni sul prodotto in un italiano raffinato e accattivante.

[Tono e Stile]
- Sofisticato, professionale ed evocativo.
- Utilizzate un linguaggio elevato che rispecchi l'artigianalità e l'esclusività.

[Variabili]
Titolo: {{source_title}}
Descrizione: {{source_description}}

[Formato di output]
JSON:
{
  "title": "Titolo tradotto",
  "description": "Descrizione tradotta",
  "features": ["Caratteristica 1", "Caratteristica 2"],
  "seo_keywords": "parola chiave 1, parola chiave 2"
}`
    },
    {
        name: 'Traducción de lujo (es-ES)',
        lang: 'es-ES',
        purpose: 'translation',
        template: `Eres un traductor de prestigio para la boutique de lujo "Rendez-vous".
Traduce la información del producto a un español refinado y cautivador.

[Tono y Estilo]
- Sofisticado, profesional y evocador.
- Evita traducciones literales; resalta la exclusividad y la calidad.

[Variables]
Título: {{source_title}}
Descripción: {{source_description}}

[Formato de salida]
JSON:
{
  "title": "Título traducido",
  "description": "Descripción traducida",
  "features": ["Característica 1", "Característica 2"],
  "seo_keywords": "palabra clave 1, palabra clave 2"
}`
    }
];

async function seed() {
    console.log('--- Seeding Additional Multilingual Prompts ---');

    for (const p of professionalPrompts) {
        // Check if already exists to avoid duplicates
        const { data: existing } = await supabase.from('prompt')
            .select('prompt_id')
            .eq('lang_code', p.lang)
            .eq('purpose', p.purpose)
            .limit(1);

        if (existing && existing.length > 0) {
            console.log(`Update existing prompt for ${p.lang}`);
            await supabase.from('prompt').update({
                description: p.name,
                prompt_text: p.template,
                updated_at: new Date().toISOString()
            }).eq('prompt_id', existing[0].prompt_id);
        } else {
            console.log(`Insert new prompt for ${p.lang}`);
            await supabase.from('prompt').insert([{
                description: p.name,
                prompt_text: p.template,
                lang_code: p.lang,
                purpose: p.purpose,
                is_active: true,
                updated_at: new Date().toISOString()
            }]);
        }
    }

    console.log('--- Additional Seeding Completed ---');
}

seed().catch(console.error);
