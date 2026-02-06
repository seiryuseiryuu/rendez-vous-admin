
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createAdmin() {
    const email = 'rendez.vous0611@gmail.com';
    const password = 'rendez.vous0920';

    console.log(`Setting up admin user: ${email}...`);

    // 1. Try to sign in first (to check if user exists)
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (signInData.user) {
        console.log('✅ User already exists and password is correct. ID:', signInData.user.id);
        return;
    }

    if (signInError && signInError.message.includes('Invalid login credentials')) {
        console.log('User might strictly exist with different password or not exist. Trying Sign Up...');
    }

    // 2. Sign Up
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                role: 'admin'
            }
        }
    });

    if (signUpError) {
        console.error('❌ Sign Up Error:', signUpError.message);
        if (signUpError.message.includes('User already registered')) {
            console.log('User exists but password might be different. Please reset password manually or via dashboard if needed.');
        }
    } else if (signUpData.user) {
        console.log('✅ User created successfully!', signUpData.user.id);
        if (signUpData.session) {
            console.log('Session active (Auto confirmed).');
        } else {
            console.log('⚠️ User created but email confirmation required (if enabled in Supabase). Please check email.');
        }
    }
}

createAdmin();
