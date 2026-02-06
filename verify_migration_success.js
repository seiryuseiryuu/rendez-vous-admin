const { createClient } = require('@supabase/supabase-js');

// New Shared Credentials
const supabaseUrl = 'https://mcylijmmihzhhdkgizot.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk2MDk1MzMsImV4cCI6MjA4NTE4NTUzM30.eGpHr_3cxhC4_GEM7eXuVKz_yHztS_FLAcCn3TCLc_Y';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

console.log(`Verifying Migration on: ${supabaseUrl}`);

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkMigration() {
    try {
        const checks = [
            { name: 'SystemSetting', query: supabase.from('systemsetting').select('*').limit(1) },
            { name: 'ShippingRate', query: supabase.from('shippingrate').select('*').limit(1) },
            { name: 'ExchangeRate', query: supabase.from('exchangerate').select('*').limit(1) },
            { name: 'Products', query: supabase.from('products').select('*').limit(1) },
            // Check for sales_rank_max column in SearchCondition to confirm that migration ran too
            // Since we don't have easy schema inspection in JS client without calling an RPC or something, 
            // we can try to insert a dummy row or select the specific column.
            // Select specific column is safer.
            { name: 'SearchCondition (Column Check)', query: supabase.from('searchcondition').select('sales_rank_max').limit(1) }
        ];

        for (const check of checks) {
            const { data, error } = await check.query;
            if (error) {
                console.log(`❌ ${check.name}: FAILED - ${error.message}`);
            } else {
                console.log(`✅ ${check.name}: EXISTS`);
            }
        }

    } catch (err) {
        console.error('Unexpected Error:', err);
    }
}

checkMigration();
