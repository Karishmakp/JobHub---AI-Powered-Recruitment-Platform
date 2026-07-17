# TalentHub — Cloud Functions Backend

Node.js + TypeScript backend deployed as Firebase Cloud Functions. Exposes a REST API (Express) backed by Firestore and Firebase Storage, plus an Auth trigger that provisions each new user's role document.

## What's included

- **`api`** — an HTTPS Cloud Function running an Express app with:
  - `GET /positions` — list open positions (any signed-in user)
  - `GET /positions/:id` — fetch one position
  - `GET /applications` — **admin only** — full applications pipeline
  - `GET /applications/me` — the signed-in candidate's own applications
  - `GET /applications/check/:positionId` — whether the candidate already applied
  - `POST /applications` — submit a new application (`multipart/form-data`, field `resume` for the file)
  - `PATCH /applications/:id/status` — **admin only** — update an application's status
- **`onAuthUserCreated`** — Auth trigger that creates a `users/{uid}` Firestore doc with `role: "user"` whenever someone signs up. To make an account an admin, open that user's document in the Firestore console and change `role` to `"admin"` (per the assignment's "create a default Admin user account directly in Firebase Authentication" note).
- **`onUserDocCreated`** — Firestore trigger safety net that defaults `role` to `"user"` if a doc is ever created without one.
- Firestore/Storage security rules (`../firestore.rules`, `../storage.rules`) that lock down direct client access — all reads/writes happen through the Admin SDK inside these functions.

## Setup

1. Install dependencies:
   ```bash
   cd functions
   npm install
   ```
2. Log in and select your Firebase project:
   ```bash
   npm install -g firebase-tools   # if you don't have the CLI yet
   firebase login
   ```
   Then set your project ID in `../.firebaserc` (replace `YOUR_FIREBASE_PROJECT_ID`).
3. Make sure these are enabled in the Firebase console for your project: **Authentication** (Email/Password, Google, Microsoft providers), **Firestore**, **Storage**.

## Seed the positions collection

The assignment says positions can be seeded directly, with no UI required:

1. Firebase Console → Project Settings → Service Accounts → **Generate new private key**. Save the downloaded file as `functions/seed/serviceAccountKey.json` (already git-ignored).
2. Run:
   ```bash
   cd functions
   npm run seed
   ```
   This writes the 7 positions from the spec into the `positions` collection.

## Run locally (Firebase Emulators)

```bash
cd functions
npm run build
firebase emulators:start --only functions,firestore,storage,auth
```

The API will be available at the URL the emulator prints, typically:
```
http://127.0.0.1:5001/YOUR_FIREBASE_PROJECT_ID/us-central1/api
```

## Run the tests

```bash
cd functions
npm test
```

26 unit tests cover:
- **Input validation** (`src/__tests__/validation.test.ts`) — every required field, invalid phone numbers, negative experience/CTC, bad graduation years, resume file-type checks, status-transition checks.
- **Firestore write logic & duplicate prevention** (`src/__tests__/applicationsService.test.ts`) — `createApplication` writes a new doc, throws on a missing position, throws on a duplicate application for the same user+position; `uploadResume` saves the buffer and returns a token-bearing download URL.
- **Auth / role-based route guards** (`src/__tests__/auth.test.ts`) — rejects missing/invalid tokens, attaches the correct role from Firestore, defaults to `"user"` when no role doc exists, and blocks non-admins from admin-only routes.

All Firebase Admin SDK calls are mocked in tests, so `npm test` never touches a real Firebase project.

## Deploy

```bash
cd functions
npm run build
firebase deploy --only functions,firestore:rules,storage:rules
```

Then deploy the frontend (from the project root, after `npm run build` in the React app):
```bash
firebase deploy --only hosting
```

## Connecting the React frontend to this backend

The frontend currently talks to a mock data layer (`src/data/store.ts` and `src/context/AuthContext.tsx` in the root project) so it can be tested without any backend. To point it at this real API instead:

1. Add the Firebase client SDK to the frontend and initialize it with your project's config.
2. In `AuthContext.tsx`, replace the mock login/signup functions with `signInWithEmailAndPassword` / `createUserWithEmailAndPassword` / `signInWithPopup`, and read the user's role from `users/{uid}` (matching what `onAuthUserCreated` writes here).
3. In `store.ts`, replace each function with a `fetch()` call to this API's endpoints (e.g. `fetch('/api/positions', { headers: { Authorization: `Bearer ${idToken}` } })`), and use `FormData` for the `POST /applications` call to include the resume file.

No other frontend component needs to change — they all go through those two files.
