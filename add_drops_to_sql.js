const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'db_master_setup.txt');
let sql = fs.readFileSync(filePath, 'utf8');

console.log('🔄 Adding DROP TABLE statements to SQL...');

// List of tables in dependency order (reverse of creation is safer for drop, but CASCADE handles it)
// We will replace "CREATE TABLE IF NOT EXISTS X" with "DROP TABLE IF EXISTS X CASCADE; CREATE TABLE X"
// Or "CREATE TABLE X" if IF NOT EXISTS wasn't there.

// Regex to find CREATE TABLE statements
// Matches: CREATE TABLE [IF NOT EXISTS] TableName
const regex = /CREATE TABLE (IF NOT EXISTS )?([a-zA-Z0-9_]+) \(/g;

sql = sql.replace(regex, (match, ifNotExists, tableName) => {
    // SearchCondition already has explicit DROP in the v2 section, so skip it to avoid double drop or logic mess
    if (tableName === 'SearchCondition') {
        return match; // Keep as is (v2 script handles it)
    }

    // For others, add DROP CASCADE
    return `DROP TABLE IF EXISTS ${tableName} CASCADE;\nCREATE TABLE ${tableName} (`;
});

// Also fix Shop insertion error specifically if needed, but DROP should fix it.
// The error was: column "country_code" does not exist.
// This confirms Shop table existed but was old version.

// Add header note
sql = sql.replace('-- Rendez-vous Master Database Setup Script (Fixed v2)', '-- Rendez-vous Master Database Setup Script (Final Clean Install)\n-- WARNING: This will DELETE existing data in these tables!');

fs.writeFileSync(filePath, sql);
console.log('✅ Updated db_master_setup.txt with DROP statements.');
