
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

// Use Service Key for higher privilege if available in verify_migration_success.js
// but I'll use Anon Key first to see what's visible, or just re-read the service key.
const supabaseUrl = 'https://mcylijmmihzhhdkgizot.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

const supabase = createClient(supabaseUrl, serviceKey);

async function listTables() {
    console.log('--- Listing Tables ---');
    // We can use a query on pg_catalog if we have an RPC, 
    // but the JS client doesn't expose this directly.
    // However, we can try to "discover" them by guessing common names 
    // or checking the results of a known RPC if exists (like query_tables).

    // Alternative: Try to select from common names.
    const tableNames = [
        'product', 'products', 'productimage', 'productimages',
        'language', 'languages', 'producttext', 'producttexts',
        'category', 'categories', 'brand', 'brands',
        'shippingrate', 'shipping_rate', 'exchangerate', 'exchange_rate'
    ];

    for (const name of tableNames) {
        const { error } = await supabase.from(name).select('*', { count: 'exact', head: true }).limit(1);
        if (!error) {
            console.log(`✅ [${name}] exists`);
        } else if (error.code !== 'PGRST116' && error.code !== '42P01') {
            // 42P01 is table not found
            console.log(`⚠️ [${name}]: ${error.message} (${error.code})`);
        } else {
            console.log(`❌ [${name}] not found`);
        }
    }
}

listTables();
