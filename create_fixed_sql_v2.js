const fs = require('fs');
const path = require('path');

// Read files
const searchV2Ctx = fs.readFileSync(path.join(__dirname, '..', 'db_search_condition_v2.sql'), 'utf8');
const unifiedCtx = fs.readFileSync(path.join(__dirname, '..', 'db_unified_schema.sql'), 'utf8');
const gmcCtx = fs.readFileSync(path.join(__dirname, '..', 'db_gmc_schema_extension.sql'), 'utf8');

let newSql = '-- Rendez-vous Master Database Setup Script (Fixed v2)\n';
newSql += '-- Run this script in Supabase SQL Editor\n\n';

// 1. SearchCondition v2
newSql += '-- === START: SearchCondition v2 ===\n';
newSql += searchV2Ctx;
newSql += '\n-- === END: SearchCondition v2 ===\n\n';

// 2. Unified Schema (Remove old SearchCondition)
newSql += '-- === START: Unified Schema ===\n';
let unifiedClean = unifiedCtx;

// Regex to match from "-- 3.5. SearchCondition" up to "-- 4. Product"
// We want to KEEP "-- 4. Product" but remove everything before it starting from SearchCondition
const searchBlockRegex = /-- =+\s*-- 3\.5\. SearchCondition[\s\S]*?(?=-- =+\s*-- 4\. Product)/;

if (searchBlockRegex.test(unifiedClean)) {
    console.log('✅ Found and removing old SearchCondition block...');
    unifiedClean = unifiedClean.replace(searchBlockRegex, '-- [SearchCondition v1 definition removed to avoid conflict]\n\n');
} else {
    console.warn('⚠️ Could not find SearchCondition block with Regex. Check file content.');
    // Fallback: Dump as is (may cause error, but less likely to break Category table)
}

newSql += unifiedClean;
newSql += '\n-- === END: Unified Schema ===\n\n';

// 3. GMC Extension
newSql += '-- === START: GMC Extension ===\n';
newSql += gmcCtx;
newSql += '\n-- === END: GMC Extension ===\n';

// Save to .txt for user convenience
fs.writeFileSync(path.join(__dirname, '..', 'db_master_setup.txt'), newSql);
console.log('Created db_master_setup.txt (overwritten with fix)');
