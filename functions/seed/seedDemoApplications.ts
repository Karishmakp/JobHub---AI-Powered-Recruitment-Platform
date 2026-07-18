/**
 * Seeds demo applications.
 *
 * Run:
 * npm run seed:demo
 */


import * as admin from "firebase-admin";


process.env.FIRESTORE_EMULATOR_HOST =
"127.0.0.1:8080";


admin.initializeApp({
 projectId:"jobportal-c2785"
});


const db=admin.firestore();



const position={

id:"demo-fullstack-engineer",

title:"Full Stack Engineer",

level:"Mid",

department:"Engineering",

location:"Remote",

salaryMin:110000,

salaryMax:145000,

postedOn:"2026-07-01",

description:
"Build React applications and Node.js APIs with Firebase."

};



const candidates=[

[
"Alex",
"Morgan",
4,
3,
"React TypeScript Node Firebase developer",
"Shortlisted"
],

[
"Sam",
"Rivera",
2,
2,
"Frontend React developer",
"Under Review"
],

[
"Jordan",
"Lee",
6,
5,
"Full stack engineer with backend experience",
"Shortlisted"
],

[
"Casey",
"Patel",
3,
1,
"QA engineer learning development",
"Pending"
],

[
"Taylor",
"Nguyen",
5,
4,
"Node developer with API experience",
"Under Review"
],

[
"Riley",
"Chen",
1,
1,
"Graduate with React Firebase projects",
"Pending"
]

] as const;



async function seed(){


const batch=db.batch();



batch.set(
db.collection("positions")
.doc(position.id),
position
);



candidates.forEach(
(
[
firstName,
lastName,
totalExperience,
relevantExperience,
aboutYourself,
status
],
index
)=>{


const ref=db.collection("applications")
.doc(`demo-${index+1}`);


batch.set(ref,{

id:ref.id,

userId:`demo-user-${index+1}`,

email:
`candidate${index+1}@demo.com`,

firstName,

lastName,

phone:"9999999999",

positionId:position.id,

positionTitle:position.title,

level:position.level,

totalExperience,

relevantExperience,

currentCTC:8,

expectedCTC:12,

noticePeriod:"30 days",

currentLocation:"Remote",

relocate:true,

highestDegree:"B.Tech",

stream:"Computer Science",

graduationYear:2020,

aboutYourself,

resumeUrl:"",

resumeFileName:"resume.pdf",

status,

appliedOn:"2026-07-10",

aiMatch:null


});


});


await batch.commit();


console.log(
"Demo applications created"
);


}


seed()
.then(()=>process.exit(0))
.catch(err=>{
console.error(err);
process.exit(1);
});