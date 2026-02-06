
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = 'https://mcylijmmihzhhdkgizot.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const supabase = createClient(supabaseUrl, serviceKey);

async function checkColumns() {
    console.log('--- Checking product columns with Service Key ---');
    const { data, error } = await supabase.from('product').select('*').limit(1);

    if (error) {
        console.log(`Error: ${error.message}`);
    } else if (data && data.length > 0) {
        console.log('Columns:', Object.keys(data[0]));
        if ('product_code' in data[0]) {
            console.log('✅ product_code exists');
        } else {
            console.log('❌ product_code MISSING');
        }
    } else {
        console.log('Product table is empty.');
    }
}

checkColumns();
