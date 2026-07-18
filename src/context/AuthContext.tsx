import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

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

import {
  doc,
  getDoc,
} from 'firebase/firestore'

import {
  auth,
  db,
} from '../firebase'

import {
  Role,
  User,
} from '../types'


interface AuthContextValue {
  user: User | null
  loading: boolean
  loginWithPassword: (
    email: string,
    password: string
  ) => Promise<void>

  signUpWithPassword: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<void>

  loginWithProvider: (
    provider: 'google' | 'microsoft'
  ) => Promise<void>

  logout: () => Promise<void>
}


const AuthContext =
  createContext<AuthContextValue | undefined>(undefined)



function friendlyAuthError(err: unknown): string {

  const code =
    (err as { code?: string })?.code || ''


  switch(code){

    case 'auth/email-already-in-use':
      return 'An account already exists with this email.'

    case 'auth/invalid-email':
      return 'Invalid email address.'

    case 'auth/weak-password':
      return 'Password must contain at least 6 characters.'

    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.'

    case 'auth/user-not-found':
      return 'No account found with this email.'

    default:
      return (err as Error)?.message ||
        'Authentication failed.'
  }
}



function splitName(
  displayName:string|null
){

  if(!displayName)
    return {
      firstName:'',
      lastName:''
    }


  const parts =
    displayName.trim().split(' ')


  return {
    firstName:parts[0],
    lastName:parts.slice(1).join(' ')
  }

}



const sleep =
(ms:number)=>
new Promise(resolve=>setTimeout(resolve,ms))



async function resolveRole(
  uid:string
):Promise<Role>{


  console.log(
    "Checking role for UID:",
    uid
  )


  for(
    let attempt=1;
    attempt<=10;
    attempt++
  ){

    const userRef =
      doc(
        db,
        "users",
        uid
      )


    const snap =
      await getDoc(userRef)


    if(snap.exists()){

      const data =
        snap.data()


      console.log(
        "Firestore user data:",
        data
      )


      if(data.role){
        return data.role as Role
      }

    }


    console.log(
      `Role not found. Retry ${attempt}`
    )


    await sleep(500)

  }


  console.warn(
    "No role found. Defaulting to user"
  )


  return "user"

}




async function buildUser(
  fbUser:FirebaseUser
):Promise<User>{


  const role =
    await resolveRole(
      fbUser.uid
    )


  const {
    firstName,
    lastName
  } =
    splitName(
      fbUser.displayName
    )


  const user:User = {

    uid:fbUser.uid,

    firstName:
      firstName ||
      fbUser.email?.split('@')[0] ||
      "User",

    lastName,

    email:
      fbUser.email || "",

    role,

    provider:
      fbUser.providerData[0]
      ?.providerId
      ?.includes("google")
        ? "google"

      :
      fbUser.providerData[0]
      ?.providerId
      ?.includes("microsoft")
        ? "microsoft"

      :
      "password"

  }


  console.log(
    "Logged user:",
    user
  )


  return user

}





export function AuthProvider({
  children
}:{
  children:React.ReactNode
}){


const [user,setUser]
=
useState<User|null>(null)


const [loading,setLoading]
=
useState(true)



useEffect(()=>{


const unsubscribe =
onAuthStateChanged(
auth,
async(firebaseUser)=>{


try{


if(firebaseUser){


const appUser =
await buildUser(
firebaseUser
)


setUser(appUser)


}

else{

setUser(null)

}


}
catch(error){

console.error(
"Auth error:",
error
)

setUser(null)

}


setLoading(false)


})


return unsubscribe


},[])





async function loginWithPassword(
email:string,
password:string
){

try{


await signInWithEmailAndPassword(
auth,
email,
password
)


}
catch(err){

throw new Error(
friendlyAuthError(err)
)

}

}





async function signUpWithPassword(
fullName:string,
email:string,
password:string
){

try{


const cred =
await createUserWithEmailAndPassword(
auth,
email,
password
)


await updateProfile(
cred.user,
{
displayName:fullName
}
)


}
catch(err){

throw new Error(
friendlyAuthError(err)
)

}


}





async function loginWithProvider(
provider:'google'|'microsoft'
){

try{


const authProvider =
provider==="google"
?
new GoogleAuthProvider()
:
new OAuthProvider(
"microsoft.com"
)


await signInWithPopup(
auth,
authProvider
)


}
catch(err){

throw new Error(
friendlyAuthError(err)
)

}


}





async function logout(){

await signOut(auth)

}





return (

<AuthContext.Provider

value={{
user,
loading,
loginWithPassword,
signUpWithPassword,
loginWithProvider,
logout
}}

>

{children}

</AuthContext.Provider>

)


}





export function useAuth(){

const ctx =
useContext(
AuthContext
)


if(!ctx){

throw new Error(
"useAuth must be used inside AuthProvider"
)

}


return ctx

}