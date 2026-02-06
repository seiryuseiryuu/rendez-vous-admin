
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function check() {
    console.log('--- Database Discovery V2 ---');

    // Attempt 1: Try common plural/singular/casing
    const targets = ['prompt', 'Prompt', 'prompts', 'Prompts', 'prompt_master', 'PromptMaster'];

    for (const t of targets) {
        const { error } = await supabase.from(t).select('*').limit(0);
        if (error) {
            console.log(`Table [${t}]: Error - ${error.message}`);
        } else {
            console.log(`Table [${t}]: EXISTS!`);
            // If exists, get columns
            const { error: insertErr } = await supabase.from(t).insert({ __diag__: true });
            if (insertErr) {
                console.log(`Columns for [${t}]: ${insertErr.message}`);
            }
        }
    }

    console.log('\n--- Checking Known App Tables ---');
    const known = ['product', 'searchcondition', 'producttext', 'aimodel', 'Language'];
    for (const k of known) {
        const { error } = await supabase.from(k).select('*').limit(0);
        console.log(`Table [${k}]: ${error ? 'Error - ' + error.message : 'OK'}`);
    }
}

check();
