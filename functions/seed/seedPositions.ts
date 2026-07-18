/**
 * Seeds Firestore `positions` collection.
 *
 * Run:
 *   npm run seed
 */

import dotenv from "dotenv";
dotenv.config();

import * as admin from "firebase-admin";


// Initialize Firebase Admin
if (admin.apps.length === 0) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");


  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin credentials. Check FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY"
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



const positions = [
  {
    title: "Entry-Level Frontend Developer",
    level: "Entry",
    department: "Engineering",
    location: "Remote",
    salaryMin: 65000,
    salaryMax: 80000,
    description:
      "Build pixel-perfect UIs using React and modern CSS. Great opportunity for recent grads to join a fast-growing product team.",
    postedOn: "2026-06-20",
  },

  {
    title: "Junior React Developer",
    level: "Junior",
    department: "Engineering",
    location: "New York, NY",
    salaryMin: 80000,
    salaryMax: 95000,
    description:
      "Work alongside senior engineers shipping features to users. Own components end-to-end from design to deployment.",
    postedOn: "2026-06-18",
  },

  {
    title: "Senior React Developer",
    level: "Senior",
    department: "Engineering",
    location: "San Francisco, CA",
    salaryMin: 140000,
    salaryMax: 170000,
    description:
      "Lead the architecture of our design system and mentor junior engineers. Requires strong React experience.",
    postedOn: "2026-06-15",
  },

  {
    title: "Node.js Backend Developer",
    level: "Mid",
    department: "Engineering",
    location: "Remote",
    salaryMin: 110000,
    salaryMax: 135000,
    description:
      "Design and maintain REST APIs and backend services using TypeScript, Node.js, and Firebase.",
    postedOn: "2026-06-12",
  },

  {
    title: "Full Stack Engineer",
    level: "Mid",
    department: "Engineering",
    location: "Austin, TX",
    salaryMin: 120000,
    salaryMax: 145000,
    description:
      "Build features across React frontend and Node.js backend systems.",
    postedOn: "2026-06-10",
  },

  {
    title: "Senior Full Stack Engineer",
    level: "Senior",
    department: "Engineering",
    location: "Remote",
    salaryMin: 150000,
    salaryMax: 185000,
    description:
      "Drive technical direction for core product features and mentor engineering teams.",
    postedOn: "2026-06-05",
  },

  {
    title: "Senior Node Developer",
    level: "Senior",
    department: "Engineering",
    location: "Remote",
    salaryMin: 135000,
    salaryMax: 165000,
    description:
      "Own scalable backend services and improve system architecture.",
    postedOn: "2026-06-01",
  },
];



async function seed() {

  try {

    console.log("Starting position seed...");


    const batch = db.batch();


    positions.forEach((position, index) => {

      const ref = db
        .collection("positions")
        .doc(`pos-${index + 1}`);


      batch.set(ref, {
        ...position,
        createdAt:
          admin.firestore.FieldValue.serverTimestamp(),
      });

    });


    await batch.commit();


    console.log(
      `Successfully seeded ${positions.length} positions`
    );


    process.exit(0);


  } catch(error){

    console.error(
      "Seeding failed:",
      error
    );

    process.exit(1);

  }

}


seed();