#!/usr/bin/env node

/**
 * Firebase Authentication Setup Checker
 * Run this to diagnose Firebase configuration issues
 */

console.log('\n🔍 Checking Firebase Configuration...\n');

// Check 1: Environment variables
console.log('1️⃣ Checking Environment Variables:');
const requiredEnvVars = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID'
];

const fs = require('fs');
const path = require('path');

try {
    const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8');
    let allPresent = true;

    requiredEnvVars.forEach(varName => {
        if (envContent.includes(varName)) {
            console.log(`   ✅ ${varName} found`);
        } else {
            console.log(`   ❌ ${varName} MISSING`);
            allPresent = false;
        }
    });

    if (allPresent) {
        console.log('   ✨ All required environment variables present!\n');
    }
} catch (error) {
    console.log('   ❌ .env file not found or cannot be read\n');
}

// Check 2: Firebase configuration file
console.log('2️⃣ Checking Firebase Configuration Files:');
const firebaseFiles = ['firebase.json', '.firebaserc', 'src/firebase.js'];
firebaseFiles.forEach(file => {
    if (fs.existsSync(path.join(__dirname, file))) {
        console.log(`   ✅ ${file} exists`);
    } else {
        console.log(`   ❌ ${file} MISSING`);
    }
});
console.log('');

// Check 3: Package dependencies
console.log('3️⃣ Checking Dependencies:');
const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf-8'));
const requiredDeps = ['firebase', 'react', 'react-dom', 'prop-types'];
requiredDeps.forEach(dep => {
    if (packageJson.dependencies[dep]) {
        console.log(`   ✅ ${dep} v${packageJson.dependencies[dep]}`);
    } else {
        console.log(`   ❌ ${dep} MISSING`);
    }
});
console.log('');

// Instructions
console.log('📋 Next Steps:\n');
console.log('If you see "auth/configuration-not-found" error:');
console.log('');
console.log('1. Go to Firebase Console:');
console.log('   https://console.firebase.google.com/project/communityone-f8c2c/authentication');
console.log('');
console.log('2. Click "Get Started" if you haven\'t already');
console.log('');
console.log('3. Enable Email/Password authentication:');
console.log('   - Go to "Sign-in method" tab');
console.log('   - Click "Email/Password"');
console.log('   - Toggle "Enable" ON');
console.log('   - Click "Save"');
console.log('');
console.log('4. Enable Google authentication:');
console.log('   - In "Sign-in method" tab');
console.log('   - Click "Google"');
console.log('   - Toggle "Enable" ON');
console.log('   - Select support email');
console.log('   - Click "Save"');
console.log('');
console.log('5. After enabling, restart your dev server:');
console.log('   npm run dev');
console.log('');
console.log('📚 For detailed guide, see: FIREBASE_SETUP.md\n');
