const { Client } = require('pg');

const HOST = 'aws-1-ap-south-1.pooler.supabase.com';
const PORT = 6543;
const USER = 'postgres.hurnozmnonwcriwnjwps';
const DATABASE = 'postgres';

const PASSWORDS = [
    'ar79r36h7NSq7cgs',
    'EEbpbK701@',
    'Qd(lfV{=C%'
];

async function tryConnect(password) {
    const client = new Client({
        host: HOST,
        port: PORT,
        user: USER,
        password: password,
        database: DATABASE,
        ssl: { rejectUnauthorized: false } // Supabase connection pooling requires SSL
    });

    try {
        await client.connect();
        return client;
    } catch (e) {
        // console.log(`Failed with password ending in ...${password.slice(-3)}: ${e.message}`);
        return null;
    }
}

async function main() {
    console.log('🔌 Connecting to Database directly (PostgreSQL)...');

    let client = null;
    for (const pass of PASSWORDS) {
        // console.log(`Trying password...`);
        client = await tryConnect(pass);
        if (client) {
            console.log('✅ Connected successfully!');
            break;
        }
    }

    if (!client) {
        console.error('❌ Failed to connect with all provided passwords.');
        return;
    }

    try {
        console.log('\n📊 Fetching latest product data...\n');

        const res = await client.query(`
            SELECT 
                p.asin, 
                p.source_title, 
                p.status, 
                p.shopify_product_id, 
                p.created_at,
                (SELECT COUNT(*) FROM "ProductText" pt WHERE pt.product_id = p.product_id AND pt.lang_code = 'en-GB') as has_en,
                (SELECT COUNT(*) FROM "ProductText" pt WHERE pt.product_id = p.product_id AND pt.lang_code = 'fr-FR') as has_fr,
                (SELECT COUNT(*) FROM "Asset" a WHERE a.product_id = p.product_id) as asset_count,
                pp.selling_price,
                pp.currency_code
            FROM "Product" p
            LEFT JOIN "ProductPrice" pp ON p.product_id = pp.product_id
            ORDER BY p.created_at DESC
            LIMIT 10
        `);

        if (res.rows.length === 0) {
            console.log('⚠️ No products found in "Product" table.');
        } else {
            for (const row of res.rows) {
                const title = row.source_title ? (row.source_title.length > 30 ? row.source_title.substring(0, 30) + '...' : row.source_title) : 'No Title';
                console.log(`📦 [${row.asin}] ${title}`);
                console.log(`   - Status: ${row.status}`);
                console.log(`   - Created: ${new Date(row.created_at).toLocaleString()}`);
                console.log(`   - Translation: EN=${row.has_en > 0 ? '✅' : '❌'} / FR=${row.has_fr > 0 ? '✅' : '❌'}`);
                console.log(`   - Images: ${row.asset_count} assets`);

                if (row.selling_price) {
                    console.log(`   - Price: ${row.selling_price} ${row.currency_code}`);
                } else {
                    console.log(`   - Price: ❌ (Not calculated)`);
                }

                if (row.shopify_product_id) {
                    console.log(`   - Shopify: ✅ Linked (ID: ${row.shopify_product_id})`);
                } else {
                    console.log(`   - Shopify: ${row.status === 'PUBLISHED' ? '❌ Error (Missing ID)' : '⏳ Pending'}`);
                }
                console.log('--------------------------------------------------');
            }
        }

    } catch (e) {
        console.error('❌ Query Error:', e.message);
    } finally {
        await client.end();
    }
}

main();
