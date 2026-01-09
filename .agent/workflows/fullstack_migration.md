---
description: Migration to Fullstack with Firebase and Gemini AI
---

# Fullstack Migration Roadmap

This workflow outlines the steps to convert the CommunityOne AI mock application into a live full-stack application using Firebase and Google Gemini API.

## Phase 1: Setup & Configuration
- [ ] Install Dependencies (`firebase`, `@google/generative-ai`)
- [ ] Create `.env` file for secure key storage
- [ ] Initialize Firebase Configuration (`src/firebase.js`)
- [ ] Initialize Gemini AI Configuration (`src/ai/gemini.js`)

## Phase 2: Authentication (Firebase Auth)
- [ ] Enable Auth in Firebase Console (Email/Password, Google)
- [ ] Update `Login.jsx` to use Firebase `signInWithEmailAndPassword` and `signInWithPopup`
- [ ] Update `App.jsx` to use `onAuthStateChanged` for real-time session management
- [ ] Create `Signup.jsx` (if not present) or add "Create Account" mode to Login

## Phase 3: Database Integration (Firestore)
- [ ] **Safety Module**:
    - [ ] Create `emergencies` collection
    - [ ] Replace `activeEmergencies` state with `onSnapshot` listener
    - [ ] Connect "Report Emergency" to `addDoc`
    - [ ] Connect "Join Response" to `updateDoc`
- [ ] **Waste Module**:
    - [ ] Create `waste_reports` collection
    - [ ] Store uploaded proof URLs (requires Firebase Storage) or base64 (for MVP)
    - [ ] Save verification results
- [ ] **User Profile**:
    - [ ] Create `users` collection to store Points, Badges, and Role

## Phase 4: AI Integration (Gemini API)
- [ ] **Waste Verification**:
    - [ ] Create `verifyWasteImage(imageFile)` function using Gemini Vision (Flash 1.5)
    - [ ] Prompt: "Analyze this image. Is it waste? what type? estimate weight."
- [ ] **Health Assistant**:
    - [ ] Integrate into `HealthModule.jsx` voice assistant
    - [ ] Use Gemini to answer health queries based on context

## Phase 5: Deployment
- [ ] Build project (`npm run build`)
- [ ] Configure `firebase.json` for hosting
- [ ] Deploy (`firebase deploy`)
