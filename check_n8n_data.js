
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkData() {
    console.log('Checking database status...');

    // 1. Check Product Count
    const { count: productCount, error: productError } = await supabase
        .from('product')
        .select('*', { count: 'exact', head: true });

    if (productError) console.error('Error fetching products:', productError.message);
    else console.log(`✅ Total Products in DB: ${productCount}`);

    // 2. Check Recent Jobs (n8n logs)
    const { data: jobs, error: jobError } = await supabase
        .from('job')
        .select('*')
        .order('started_at', { ascending: false })
        .limit(5);

    if (jobError) console.error('Error fetching jobs:', jobError.message);
    else {
        console.log('\nRecent n8n Jobs:');
        if (jobs.length === 0) console.log('No jobs found.');
        jobs.forEach(job => {
            console.log(`- [${job.status}] ${job.workflow_name} at ${new Date(job.started_at).toLocaleString()}`);
            if (job.error_message) console.log(`  Error: ${job.error_message}`);
        });
    }
}

checkData();
