
const https = require('https');

const API_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI0Y2U0MWJhNS01ZjQxLTRlZjEtODI5ZS02NjQzZTk2YTkzNzgiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwiaWF0IjoxNzY5Mzg4MzAyfQ.6Oy4ohhfs1dWOkIfP-g5en4Is_6yLaphw_TgU5MKRdg';
const N8N_BASE_URL = 'https://n8n.srv1135803.hstgr.cloud';

function makeRequest(method, path) {
    return new Promise((resolve, reject) => {
        const req = https.request(`${N8N_BASE_URL}${path}`, {
            method: method,
            headers: {
                'X-N8N-API-KEY': API_TOKEN,
                'Content-Type': 'application/json'
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, body: data }));
        });
        req.on('error', reject);
        req.end();
    });
}

async function main() {
    console.log('🚀 Fetching workflows to find DB host...');
    const res = await makeRequest('GET', '/api/v1/workflows');
    if (res.statusCode === 200) {
        const workflows = JSON.parse(res.body).data;
        // Find WF-1 or Amazon related
        const target = workflows.find(w => w.name.includes('Amazon') || w.name.includes('WF-1'));
        if (target) {
            console.log(`Checking Workflow: ${target.name} (${target.id})`);
            const detailRes = await makeRequest('GET', `/api/v1/workflows/${target.id}`);
            const detail = JSON.parse(detailRes.body);

            // Find Postgres node
            const pgNode = detail.nodes.find(n => n.type === 'n8n-nodes-base.postgres');
            if (pgNode && pgNode.credentials && pgNode.credentials.postgres) {
                console.log('Found Postgres Credential ID:', pgNode.credentials.postgres.id);
                // Now we need to get the credential detail
                const credRes = await makeRequest('GET', `/api/v1/credentials/${pgNode.credentials.postgres.id}`);
                console.log('Credential Status:', credRes.statusCode);
                // Note: Credential detail might NOT show the password but should show host/user.
                console.log('Credential Data:', credRes.body);
            } else {
                console.log('No Postgres node found in this workflow.');
            }
        } else {
            console.log('No matching workflow found.');
        }
    } else {
        console.error('Failed to fetch workflows:', res.body);
    }
}

main();
