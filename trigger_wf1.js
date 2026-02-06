require('dotenv').config({ path: '.env.local' });

const webhookUrl = process.env.NEXT_PUBLIC_N8N_WF1_WEBHOOK;

if (!webhookUrl) {
    console.error('Error: NEXT_PUBLIC_N8N_WF1_WEBHOOK is not defined in .env.local');
    process.exit(1);
}

async function triggerWF1() {
    console.log(`Triggering WF-1 at: ${webhookUrl}`);

    try {
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'IMPORT_PRODUCTS', source: 'admin-cli' })
        });

        if (response.ok) {
            const data = await response.text();
            console.log('WF-1 triggered successfully.');
            console.log('Response:', data);
        } else {
            console.error('Failed to trigger WF-1:', response.status, response.statusText);
            const errorData = await response.text();
            console.error('Error data:', errorData);
        }
    } catch (error) {
        console.error('Error during fetch:', error.message);
    }
}

triggerWF1();
