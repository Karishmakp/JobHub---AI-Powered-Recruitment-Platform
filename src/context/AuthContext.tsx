import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  onAuthStateChanged,
  GoogleAuthProvider,
  OAuthProvider,
  User as FirebaseUser,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { Role, User } from '../types'

interface AuthContextValue {
  user: User | null
  loading: boolean
  loginWithPassword: (email: string, password: string) => Promise<void>
  signUpWithPassword: (fullName: string, email: string, password: string) => Promise<void>
  loginWithProvider: (provider: 'google' | 'microsoft') => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

// Friendly messages for the Firebase Auth error codes users are most likely to hit.
function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || ''
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Try logging in instead.'
    case 'auth/invalid-email':
      return 'Enter a valid email address.'
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.'
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.'
    case 'auth/user-not-found':
      return 'No account found with this email.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'auth/popup-closed-by-user':
      return 'Sign-in was cancelled.'
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.'
    default:
      return (err as Error)?.message || 'Something went wrong. Please try again.'
  }
}

function splitName(displayName: string | null): { firstName: string; lastName: string } {
  if (!displayName) return { firstName: '', lastName: '' }
  const [firstName, ...rest] = displayName.trim().split(' ')
  return { firstName: firstName || '', lastName: rest.join(' ') }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Reads the caller's role from Firestore `users/{uid}`. That document is
 * created by the `onAuthUserCreated` Cloud Function trigger right after
 * signup, so we retry briefly in case the trigger hasn't finished yet.
 */
async function resolveRole(uid: string): Promise<Role> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const snap = await getDoc(doc(db, 'users', uid))
    if (snap.exists()) {
      return (snap.data().role as Role) || 'user'
    }
    await wait(400)
  }
  return 'user'
}

async function buildUser(fbUser: FirebaseUser): Promise<User> {
  const role = await resolveRole(fbUser.uid)
  const { firstName, lastName } = splitName(fbUser.displayName)
  return {
    uid: fbUser.uid,
    firstName: firstName || fbUser.email?.split('@')[0] || 'User',
    lastName,
    email: fbUser.email || '',
    role,
    provider: (fbUser.providerData[0]?.providerId.includes('google') && 'google') ||
      (fbUser.providerData[0]?.providerId.includes('microsoft') && 'microsoft') ||
      'password',
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Persists session across refresh automatically via Firebase Auth's own
  // browser persistence — this listener just keeps React state in sync.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const nextUser = await buildUser(fbUser)
          setUser(nextUser)
        } catch (err) {
          console.error('Failed to resolve user role', err)
          setUser(null)
        }
      } else {
        setUser(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  async function loginWithPassword(email: string, password: string) {
    if (!email || !password) throw new Error('Email and password are required.')
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (err) {
      throw new Error(friendlyAuthError(err))
    }
  }

  async function signUpWithPassword(fullName: string, email: string, password: string) {
    if (!fullName || !email || !password) throw new Error('All fields are required.')
    if (password.length < 6) throw new Error('Password must be at least 6 characters.')
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: fullName })
    } catch (err) {
      throw new Error(friendlyAuthError(err))
    }
  }

  async function loginWithProvider(provider: 'google' | 'microsoft') {
    try {
      const authProvider = provider === 'google' ? new GoogleAuthProvider() : new OAuthProvider('microsoft.com')
      await signInWithPopup(auth, authProvider)
    } catch (err) {
      throw new Error(friendlyAuthError(err))
    }
  }

  async function logout() {
    await signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ user, loading, loginWithPassword, signUpWithPassword, loginWithProvider, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
