
const https = require('https');

const WEBHOOK_URL = 'https://n8n.srv1135803.hstgr.cloud/webhook-test/wf5-shopify-sync';

function trigger() {
    return new Promise((resolve) => {
        const req = https.request(WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => resolve({ status: res.statusCode, body: data }));
        });
        req.on('error', e => resolve({ status: 0, body: e.message }));
        req.write(JSON.stringify({ test: true, timestamp: new Date().toISOString() }));
        req.end();
    });
}

async function main() {
    console.log(`🚀 Triggering Test Shopify Sync: ${WEBHOOK_URL}...`);
    const res = await trigger();
    console.log(`Status: ${res.status}`);
    console.log(`Response: ${res.body}`);
}

main();
