const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'db_master_setup.txt');
let sql = fs.readFileSync(filePath, 'utf8');

console.log('🔄 Adding DROP FUNCTION statements...');

// 1. find_or_create_brand
sql = sql.replace(
    'CREATE OR REPLACE FUNCTION find_or_create_brand(p_brand_name TEXT)',
    'DROP FUNCTION IF EXISTS find_or_create_brand(TEXT) CASCADE;\nCREATE OR REPLACE FUNCTION find_or_create_brand(p_brand_name TEXT)'
);

// 2. find_or_create_category
sql = sql.replace(
    'CREATE OR REPLACE FUNCTION find_or_create_category(p_category_name TEXT)',
    'DROP FUNCTION IF EXISTS find_or_create_category(TEXT) CASCADE;\nCREATE OR REPLACE FUNCTION find_or_create_category(p_category_name TEXT)'
);

// 3. get_gmc_feed_by_lang
// Note: Arguments need to match exactly including spaces and quotes
sql = sql.replace(
    "CREATE OR REPLACE FUNCTION get_gmc_feed_by_lang(p_lang_code TEXT, p_shop_name TEXT DEFAULT 'TOKYO FINE MARKET')",
    "DROP FUNCTION IF EXISTS get_gmc_feed_by_lang(TEXT, TEXT) CASCADE;\nCREATE OR REPLACE FUNCTION get_gmc_feed_by_lang(p_lang_code TEXT, p_shop_name TEXT DEFAULT 'TOKYO FINE MARKET')"
);

fs.writeFileSync(filePath, sql);
console.log('✅ Updated db_master_setup.txt with DROP FUNCTION statements.');
