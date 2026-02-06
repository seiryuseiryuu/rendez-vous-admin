
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = 'https://mcylijmmihzhhdkgizot.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const supabase = createClient(supabaseUrl, serviceKey);

async function checkImageSchema() {
    console.log('--- Checking productimage columns ---');
    // We can't select columns if no rows exist? 
    // Actually, we can try to insert an invalid object and see the error.
    const { error } = await supabase.from('productimage').insert({ 'invalid_col_name': true });
    console.log('Insert Error (revealing schema?):', error?.message);
}

checkImageSchema();
