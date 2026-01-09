# Firebase Setup Guide - CommunityOne AI

## Current Issue: Authentication Not Configured

You're seeing the error: `Firebase: Error (auth/configuration-not-found)`

This means Firebase Authentication is not enabled in your Firebase Console yet.

## 🔥 Step-by-Step Firebase Setup

### 1. Enable Firebase Authentication

1. **Go to Firebase Console:**
   - Visit: https://console.firebase.google.com/project/communityone-f8c2c/authentication
   - Or navigate manually:
     - Go to https://console.firebase.google.com
     - Select project: **communityone-f8c2c**
     - Click **Authentication** in left sidebar

2. **Get Started:**
   - Click the **"Get Started"** button (if you see it)
   - This initializes the Authentication service

3. **Enable Sign-in Methods:**
   
   **a) Email/Password Authentication:**
   - Click on **"Sign-in method"** tab
   - Find **"Email/Password"** in the list
   - Click on it
   - Toggle **"Enable"** to ON
   - Click **"Save"**
   
   **b) Google Authentication:**
   - In the same **"Sign-in method"** tab
   - Find **"Google"** in the providers list
   - Click on it
   - Toggle **"Enable"** to ON
   - Select your **Project support email** from dropdown (jithinpj2003@gmail.com)
   - Click **"Save"**

### 2. Enable Firestore Database (For Data Storage)

1. **Go to Firestore:**
   - Visit: https://console.firebase.google.com/project/communityone-f8c2c/firestore
   - Click **"Create database"**

2. **Choose Mode:**
   - Select **"Start in test mode"** (for development)
   - Click **"Next"**

3. **Choose Location:**
   - Select **"asia-south1 (Mumbai)"** or closest region
   - Click **"Enable"**

4. **Security Rules (Test Mode - 30 days):**
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if request.time < timestamp.date(2026, 2, 7);
       }
     }
   }
   ```

### 3. Enable Firebase Storage (For Image Uploads)

1. **Go to Storage:**
   - Visit: https://console.firebase.google.com/project/communityone-f8c2c/storage
   - Click **"Get started"**

2. **Security Rules:**
   - Select **"Start in test mode"**
   - Click **"Next"**

3. **Choose Location:**
   - Select same region as Firestore
   - Click **"Done"**

### 4. Verify Configuration

After enabling all services, your Firebase should have:

✅ **Authentication** - Email/Password + Google enabled
✅ **Firestore Database** - Created in test mode
✅ **Storage** - Created for file uploads
✅ **Hosting** - Already deployed (communityone-f8c2c.web.app)

### 5. Test the Application

1. **Clear browser cache and cookies** for localhost:5173
2. **Restart the dev server:**
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```
3. **Try signing up again** with:
   - Email: jithinpj2003@gmail.com
   - Or use Google Sign-in

## 🔍 Troubleshooting

### Error: "auth/configuration-not-found"
- ✅ Solution: Enable Authentication in Firebase Console (steps above)

### Error: "auth/unauthorized-domain"
- Go to: Firebase Console → Authentication → Settings → Authorized domains
- Add: `localhost` (should be there by default)

### Error: "Missing or insufficient permissions"
- Go to: Firestore → Rules
- Make sure test mode rules are active

### Error: Storage upload fails
- Go to: Storage → Rules
- Make sure test mode rules are active

## 📊 Firebase Console Quick Links

- **Project Overview:** https://console.firebase.google.com/project/communityone-f8c2c
- **Authentication:** https://console.firebase.google.com/project/communityone-f8c2c/authentication
- **Firestore:** https://console.firebase.google.com/project/communityone-f8c2c/firestore
- **Storage:** https://console.firebase.google.com/project/communityone-f8c2c/storage
- **Hosting:** https://console.firebase.google.com/project/communityone-f8c2c/hosting

## 🎯 What Each Service Does

1. **Authentication**: User login/signup with email & Google
2. **Firestore**: Stores all app data (emergencies, health records, etc.)
3. **Storage**: Stores uploaded images (waste proof, civic issues, etc.)
4. **Hosting**: Serves your web app (already deployed!)

## ✅ After Setup Checklist

Once you've completed the setup:

- [ ] Authentication enabled (Email + Google)
- [ ] Firestore database created
- [ ] Storage bucket created
- [ ] Tested login locally
- [ ] Signed up first user successfully
- [ ] Rebuild and redeploy: `npm run build && firebase deploy`

## 🚀 Production Security Rules (Later)

For production, update Firestore rules to:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    
    // Emergencies collection
    match /emergencies/{emergencyId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null;
    }
    
    // Add more specific rules for other collections
  }
}
```

## 📞 Support

If you still face issues after following these steps:
1. Check Firebase Console for any error messages
2. Check browser console for detailed error logs
3. Ensure your Firebase project quota isn't exceeded (free tier limits)

---

**Remember:** Test mode rules expire after 30 days. Set production rules before deploying!
