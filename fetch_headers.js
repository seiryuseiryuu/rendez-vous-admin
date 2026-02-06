
const https = require('https');

const url = 'https://mcylijmmihzhhdkgizot.supabase.co/rest/v1/';

https.get(url, (res) => {
    console.log('Status Code:', res.statusCode);
    console.log('Headers:', res.headers);
    res.on('data', () => { });
}).on('error', (e) => {
    console.error('Error:', e.message);
});
