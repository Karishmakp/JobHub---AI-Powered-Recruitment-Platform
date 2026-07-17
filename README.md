# TalentHub — Job Application Portal (Fully Integrated)

React + TypeScript frontend, wired to a real Node.js/TypeScript Cloud Functions backend, using **your Firebase project (`jobportal-c2785`)** for Authentication, Firestore, and Storage. No more demo/mock data — login, signup, positions, applications, resume upload, and the admin dashboard all hit the real backend.

## 1. Where to put this

Unzip it anywhere on your machine, e.g.:

```
~/projects/talenthub/
```

Inside you'll find two things that get run separately:

```
talenthub/
  src/                 ← React frontend (Vite)
  functions/           ← Node.js Cloud Functions backend
  firebase.json, .firebaserc, firestore.rules, storage.rules
  .env                 ← your real Firebase project config (already filled in)
```

## 2. One-time setup

You said you already have a Firebase project — good, `.env` and `.firebaserc` are already pointed at `jobportal-c2785`. Just confirm in the [Firebase Console](https://console.firebase.google.com/project/jobportal-c2785):

1. **Authentication → Sign-in method** → enable **Email/Password** and **Google**. (Microsoft requires adding a custom OIDC provider — skip it for now if you haven't configured it; the Google + email/password flow will work immediately.)
2. **Firestore Database** → created (any mode; our rules lock it down).
3. **Storage** → created.
4. Install the Firebase CLI once, globally, if you don't have it:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```

## 3. Install dependencies

Two separate `node_modules` — one for the frontend, one for the backend:

```bash
cd talenthub
npm install

cd functions
npm install
cd ..
```

## 4. Seed the 7 job positions into Firestore

1. Firebase Console → ⚙️ **Project Settings → Service Accounts → Generate new private key**. Save the downloaded JSON as:
   ```
   talenthub/functions/seed/serviceAccountKey.json
   ```
   (already git-ignored, safe to keep locally)
2. Run:
   ```bash
   cd functions
   npm run seed
   ```
   You should see `Seeded 7 positions into Firestore.` — check the Firestore console to confirm.

## 5. Run the backend (Cloud Functions emulator)

```bash
cd functions
npm run build
firebase emulators:start --only functions,firestore,storage,auth
```

Leave this running. It prints the emulator API URL — it should match what's already in `.env`:
```
VITE_API_BASE_URL=http://127.0.0.1:5001/jobportal-c2785/us-central1/api
```
If your project ID or region differs, update that line in `.env` to match.

> **Note on emulators vs. real Firebase:** the emulator suite runs Firestore/Storage/Auth *locally* — it does not touch your live Firebase project's data. This is the fastest way to develop and test. When you're ready to go live, see step 7.

## 6. Run the frontend

In a **second terminal**, from the project root:

```bash
npm run dev
```

Open the printed URL (usually `http://localhost:5173`).

## 7. Try it end-to-end

- **Sign up** with a real email + password (or click Google). This creates a real Firebase Auth user, and the `onAuthUserCreated` Cloud Function automatically creates their `users/{uid}` Firestore doc with `role: "user"`.
- You'll land on **Open Positions** — these come live from Firestore via `GET /positions`.
- Click **Apply Now**, fill the form, upload a real PDF/DOC — this uploads to Firebase Storage and writes a real Firestore document via `POST /applications`.
- Check **Applied Positions** — pulled live via `GET /applications/me`.

### Making yourself an Admin

The spec says to create the admin account directly rather than through a signup form:

1. Sign up normally through the app (or Firebase Console → Authentication → Add user) with the email you want to be admin.
2. Firebase Console → **Firestore Database → `users` collection → find that user's document (by uid)**.
3. Change the `role` field from `"user"` to `"admin"`.
4. Log out and log back in in the app — you'll land on the Admin Dashboard, with live charts and the full applications table (`GET /applications`, `PATCH /applications/:id/status`).

## 8. Deploying for real (optional, once local testing looks good)

```bash
# Backend
cd functions
npm run build
firebase deploy --only functions,firestore:rules,firestore:indexes,storage:rules

# Frontend
cd ..
npm run build
firebase deploy --only hosting
```

After deploying functions, update `.env`:
```
VITE_API_BASE_URL=https://us-central1-jobportal-c2785.cloudfunctions.net/api
```
then rebuild the frontend (`npm run build`) before deploying hosting, so the deployed site points at your live API instead of the emulator.

## What's actually wired up now

| Feature | Before | Now |
|---|---|---|
| Login / Signup | Fake, any email worked | Real Firebase Authentication (email/password + Google) |
| Role (admin/user) | Guessed from email string | Read from Firestore `users/{uid}.role`, set by a Cloud Function trigger on signup |
| Session persistence | `sessionStorage` | Firebase Auth's own persistence |
| Positions list | Hardcoded array | Live Firestore query via `GET /positions` |
| Application submit | Saved to browser `localStorage` | Real `POST /applications` — validates input, uploads resume to Firebase Storage, writes to Firestore, blocks duplicates |
| Applied Positions | Filtered local array | Live `GET /applications/me` |
| Admin dashboard & table | Local mock data | Live `GET /applications`, status updates via `PATCH /applications/:id/status` |
| Resume preview/download | Toast placeholder | Real Firebase Storage download URL |

## Troubleshooting

- **"You must be signed in" errors right after signup:** the Cloud Function that creates your role doc runs asynchronously — the app already retries for ~2 seconds. If it still fails, make sure the emulators (or deployed functions) are actually running.
- **CORS errors:** confirm the emulator/API is running and `VITE_API_BASE_URL` in `.env` matches its printed URL exactly (including the project ID and region).
- **Stuck on "Loading…" after login:** open the emulator UI (usually `http://127.0.0.1:4000`) and check the Firestore `users` collection — if no document was created, check the Functions logs tab for errors from `onAuthUserCreated`.
- **Google sign-in popup fails locally:** add `localhost` to Firebase Console → Authentication → Settings → Authorized domains (it's usually there by default).
