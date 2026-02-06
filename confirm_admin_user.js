/**
 * Confirm Admin User via Supabase Admin API
 * 
 * This script requires the Service Role Key from Supabase Dashboard
 * Get it from: Project Settings > API > service_role key
 */
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://mcylijmmihzhhdkgizot.supabase.co';

// ★★★ ここにService Role Keyを入力してください ★★★
// Supabase Dashboard > Project Settings > API > service_role (secret) 
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYwOTUzMywiZXhwIjoyMDg1MTg1NTMzfQ.ODRrXrNZF1nW-IhGeEmFDCB8PXk7RX-sp8p6kOIm3d8';

if (SERVICE_ROLE_KEY === 'YOUR_SERVICE_ROLE_KEY_HERE') {
    console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║  ⚠️  Service Role Key が必要です                                  ║
╠═══════════════════════════════════════════════════════════════════╣
║                                                                     ║
║  1. Supabaseダッシュボードにログイン                               ║
║     https://supabase.com/dashboard                                  ║
║                                                                     ║
║  2. プロジェクト選択後、左下の「Project Settings」をクリック       ║
║                                                                     ║
║  3. 「API」タブを開く                                              ║
║                                                                     ║
║  4. 「Project API keys」セクションの「service_role」の              ║
║     「Reveal」をクリックしてキーをコピー                           ║
║                                                                     ║
║  5. このファイルの SERVICE_ROLE_KEY 変数にペースト                  ║
║                                                                     ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                     ║
║  【または、より簡単な方法】                                        ║
║                                                                     ║
║  Supabase Dashboard > Authentication > Users で                     ║
║  ユーザー "rendez.vous0611@gmail.com" を見つけて                   ║
║  右クリック → "Confirm user" をクリック                           ║
║                                                                     ║
╚═══════════════════════════════════════════════════════════════════╝
`);
    process.exit(0);
}

// Service role key を使用してadminクライアントを作成
const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function confirmUser() {
    const email = 'rendez.vous0611@gmail.com';

    console.log(`Finding user: ${email}...`);

    // 1. Find user by email
    const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers();

    if (listError) {
        console.error('❌ Error listing users:', listError.message);
        return;
    }

    const user = users.find(u => u.email === email);

    if (!user) {
        console.log('❌ User not found. Creating new user...');

        const { data, error } = await supabaseAdmin.auth.admin.createUser({
            email,
            password: 'rendez.vous0920',
            email_confirm: true // Auto-confirm the email
        });

        if (error) {
            console.error('❌ Error creating user:', error.message);
        } else {
            console.log('✅ User created and confirmed!', data.user.id);
        }
        return;
    }

    console.log(`Found user: ${user.id}`);
    console.log(`Email confirmed: ${user.email_confirmed_at ? 'Yes' : 'No'}`);

    if (!user.email_confirmed_at) {
        console.log('Confirming user...');

        const { data, error } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
            email_confirm: true
        });

        if (error) {
            console.error('❌ Error confirming user:', error.message);
        } else {
            console.log('✅ User email confirmed!');
        }
    } else {
        console.log('✅ User is already confirmed.');
    }
}

confirmUser();
