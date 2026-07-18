import dotenv from "dotenv";
dotenv.config();

import * as admin from "firebase-admin";
import serviceAccount from "../serviceAccountKey.json";


if (admin.apps.length === 0) {

  admin.initializeApp({
    credential: admin.credential.cert(
      serviceAccount as admin.ServiceAccount
    ),
  });

}


let _db: admin.firestore.Firestore | undefined;

export function getDb() {
  if (!_db) {
    _db = admin.firestore();
  }

  return _db;
}



let _auth: admin.auth.Auth | undefined;

export function getAuth() {

  if (!_auth) {
    _auth = admin.auth();
  }

  return _auth;
}


export { admin };