
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkSearchConditions() {
    console.log('Checking SearchCondition table...');
    const { data, error } = await supabase.from('searchcondition').select('*');

    if (error) console.log('Error:', error.message);
    else {
        console.log(`Found ${data.length} search conditions.`);
        console.log(JSON.stringify(data, null, 2));
    }
}

checkSearchConditions();
