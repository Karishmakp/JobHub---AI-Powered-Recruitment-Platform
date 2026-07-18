/**
 * Creates an admin user in Firebase Authentication
 * and stores admin role in Firestore.
 *
 * Run:
 *   npm run seed:admin
 */

import dotenv from "dotenv";
dotenv.config();

import * as admin from "firebase-admin";


// Initialize Firebase Admin
if (admin.apps.length === 0) {

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey =
    process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");


  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin credentials. Check .env file"
    );
  }


  admin.initializeApp({

    credential: admin.credential.cert({

      projectId,
      clientEmail,
      privateKey,

    }),

  });

}



const db = admin.firestore();
const auth = admin.auth();



const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "123456";
const ADMIN_NAME = "Admin";



async function seed() {

  try {


    console.log("Creating admin user...");


    let uid: string;



    // Check if admin already exists

    try {

      const existing =
        await auth.getUserByEmail(ADMIN_EMAIL);


      uid = existing.uid;


      console.log(
        `Admin already exists. UID: ${uid}`
      );


    } catch {


      const created =
        await auth.createUser({

          email: ADMIN_EMAIL,

          password: ADMIN_PASSWORD,

          displayName: ADMIN_NAME,

          emailVerified: true,

        });


      uid = created.uid;


      console.log(
        `Created admin user. UID: ${uid}`
      );

    }



    // Store admin role in Firestore

    await db
      .collection("users")
      .doc(uid)
      .set(
        {

          email: ADMIN_EMAIL,

          firstName: ADMIN_NAME,

          lastName: "",

          role: "admin",

          createdAt:
            admin.firestore.FieldValue.serverTimestamp(),

        },

        {
          merge: true,
        }

      );



    console.log(
      "Admin role saved successfully"
    );


    console.log("\n======================");
    console.log("Admin Login Details");
    console.log("======================");
    console.log(
      `Email: ${ADMIN_EMAIL}`
    );
    console.log(
      `Password: ${ADMIN_PASSWORD}`
    );
    console.log("======================\n");



    process.exit(0);



  } catch(error) {


    console.error(
      "Admin seeding failed:",
      error
    );


    process.exit(1);

  }

}



seed();