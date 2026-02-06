const fs = require('fs');
const path = require('path');

// Read files
const searchV2Ctx = fs.readFileSync(path.join(__dirname, '..', 'db_search_condition_v2.sql'), 'utf8');
const unifiedCtx = fs.readFileSync(path.join(__dirname, '..', 'db_unified_schema.sql'), 'utf8');
const gmcCtx = fs.readFileSync(path.join(__dirname, '..', 'db_gmc_schema_extension.sql'), 'utf8');

let newSql = '-- Rendez-vous Master Database Setup Script (Fixed)\n';
newSql += '-- Run this script in Supabase SQL Editor\n\n';

// 1. SearchCondition v2 (Must be first for FK dependencies)
newSql += '-- === START: SearchCondition v2 ===\n';
newSql += searchV2Ctx;
newSql += '\n-- === END: SearchCondition v2 ===\n\n';

// 2. Unified Schema (Remove old SearchCondition)
newSql += '-- === START: Unified Schema ===\n';
let unifiedClean = unifiedCtx;

// Remove CREATE TABLE SearchCondition block (approximate match by content or marker)
// Note: Using a simple string replacement logic for known structure
// Lines 58 to 94 in original file based on previous view_file
// "3.5. SearchCondition テーブル" section
const searchCondStartMarker = '-- =================================================================================\n-- 3.5. SearchCondition テーブル';
const searchCondEndMarker = '-- =================================================================================\n-- 4. Product テーブル';

const startIdx = unifiedClean.indexOf(searchCondStartMarker);
const endIdx = unifiedClean.indexOf(searchCondEndMarker);

if (startIdx !== -1 && endIdx !== -1) {
    console.log('Removing old SearchCondition definition...');
    unifiedClean = unifiedClean.substring(0, startIdx) + unifiedClean.substring(endIdx);
} else {
    console.warn('Could not auto-remove SearchCondition from Unified Schema. Please check manually.');
}

newSql += unifiedClean;
newSql += '\n-- === END: Unified Schema ===\n\n';

// 3. GMC Extension
newSql += '-- === START: GMC Extension ===\n';
newSql += gmcCtx;
newSql += '\n-- === END: GMC Extension ===\n';

fs.writeFileSync(path.join(__dirname, '..', 'db_master_setup_fixed.txt'), newSql);
console.log('Created db_master_setup_fixed.txt');
