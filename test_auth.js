/**
 * Confirm Admin User in Supabase
 * Uses Service Role Key to bypass email confirmation
 */
const { createClient } = require('@supabase/supabase-js');

// Service role key is needed to admin operations
const SUPABASE_URL = 'https://mcylijmmihzhhdkgizot.supabase.co';
// We need the service role key for admin user operations
// Let's try with anon key first to check the user status

const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jeWxpam1taWh6aGhka2dpem90Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk2MDk1MzMsImV4cCI6MjA4NTE4NTUzM30.eGpHr_3cxhC4_GEM7eXuVKz_yHztS_FLAcCn3TCLc_Y';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function main() {
    const email = 'rendez.vous0611@gmail.com';
    const password = 'rendez.vous0920';

    console.log('Testing login with:', email);

    // Try to sign in
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        console.log('❌ Login Error:', error.message);
        console.log('Error Code:', error.code);

        if (error.message.includes('Email not confirmed')) {
            console.log('\n⚠️ Email confirmation is required.');
            console.log('Please go to Supabase Dashboard:');
            console.log('  https://supabase.com/dashboard/project/mcylijmmihzhhdkgizot/auth/users');
            console.log('  And confirm the user manually, OR disable email confirmation:');
            console.log('  Authentication > Providers > Email > Confirm email = OFF');
        }
    } else if (data.user) {
        console.log('✅ Login successful!');
        console.log('User ID:', data.user.id);
        console.log('Email:', data.user.email);
        console.log('Email Confirmed:', data.user.email_confirmed_at ? 'Yes' : 'No');
    }
}

main();
