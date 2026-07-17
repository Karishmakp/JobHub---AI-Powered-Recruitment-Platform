/**
 * Seeds an admin user into the Auth Emulator + Firestore Emulator.
 *
 * Run:
 *   1. Start emulator:
 *      firebase emulators:start --only auth,firestore
 *
 *   2. Seed:
 *      npm run seed:admin
 */

import * as admin from "firebase-admin";

admin.initializeApp({
  projectId: "jobportal-c2785",
});

process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";

const db = admin.firestore();
const auth = admin.auth();

const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "123456";
const ADMIN_NAME = "Admin";

async function seed() {
  let uid: string;

  try {
    const existing = await auth.getUserByEmail(ADMIN_EMAIL);
    uid = existing.uid;
    console.log(`Admin auth user already exists (uid: ${uid}), reusing it.`);
  } catch {
    const created = await auth.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      displayName: ADMIN_NAME,
      emailVerified: true,
    });
    uid = created.uid;
    console.log(`Created admin auth user (uid: ${uid}).`);
  }

  // Force role to "admin" regardless of what any signup trigger may have
  // set, so this always wins as the source of truth for this account.
  await db.collection("users").doc(uid).set(
    {
      email: ADMIN_EMAIL,
      firstName: ADMIN_NAME,
      lastName: "",
      role: "admin",
    },
    { merge: true }
  );

  console.log(`Set role "admin" on users/${uid}`);
  console.log(`\nLogin with: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}\n`);
}

seed()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("Admin seeding failed:", error);
    process.exit(1);
  });