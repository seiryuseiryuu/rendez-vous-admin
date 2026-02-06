const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://mcylijmmihzhhdkgizot.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8');

async function test() {
    console.log('Fetching prompt...');
    const { data, error } = await s.from('prompt').select('*');
    if (error) {
        console.error('Fetch error:', error);
    } else {
        console.log('Fetch success, count:', data.length);
    }
}

test();
