
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = 'https://mcylijmmihzhhdkgizot.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const supabase = createClient(supabaseUrl, serviceKey);

async function compareCounts() {
    const pairs = [
        ['product', 'products'],
        ['productimage', 'productimages'],
        ['language', 'languages'],
        ['producttext', 'producttexts'],
        ['category', 'categories'],
        ['brand', 'brands']
    ];

    console.log('--- Row Count Comparison ---');
    for (const [singular, plural] of pairs) {
        const { count: sCount } = await supabase.from(singular).select('*', { count: 'exact', head: true });
        const { count: pCount } = await supabase.from(plural).select('*', { count: 'exact', head: true });
        console.log(`${singular}: ${sCount || 0} rows | ${plural}: ${pCount || 0} rows`);
    }
}

compareCounts();
