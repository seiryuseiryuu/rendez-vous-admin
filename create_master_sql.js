const fs = require('fs');
const path = require('path');

const files = [
    'db_unified_schema.sql',
    'db_gmc_schema_extension.sql',
    'db_search_condition_v2.sql'
];

let masterSql = '-- Rendez-vous Master Database Setup Script\n';
masterSql += '-- Run this script in Supabase SQL Editor\n\n';

for (const file of files) {
    const filePath = path.join(__dirname, '..', file);
    if (fs.existsSync(filePath)) {
        masterSql += `\n-- === START: ${file} ===\n`;
        masterSql += fs.readFileSync(filePath, 'utf8');
        masterSql += `\n-- === END: ${file} ===\n`;
    }
}

fs.writeFileSync(path.join(__dirname, '..', 'db_master_setup.sql'), masterSql);
console.log('Created db_master_setup.sql');
