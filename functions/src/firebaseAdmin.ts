import * as admin from 'firebase-admin'

if (admin.apps.length === 0) {
  admin.initializeApp()
}

let _db: admin.firestore.Firestore | undefined
export function getDb(): admin.firestore.Firestore {
  if (!_db) _db = admin.firestore()
  return _db
}

let _auth: admin.auth.Auth | undefined
export function getAuth(): admin.auth.Auth {
  if (!_auth) _auth = admin.auth()
  return _auth
}

export { admin }