# TalentHub Backend — AI Recruitment Platform API

TalentHub backend is a Node.js + TypeScript REST API that powers the AI-enabled recruitment platform.

The backend handles:

* Authentication verification
* User role management
* Job position management
* Candidate applications
* Resume uploads
* Application analysis
* AI-powered hiring insights
* Secure communication between frontend and Firebase services

The backend is built using **Express.js** and deployed using **Firebase Cloud Functions**.

---

# 🚀 Backend Architecture

```
                React Frontend
                     |
                     |
              REST API (Express)
                     |
        --------------------------------
        |              |               |
 Firebase Auth    Firestore        Storage
        |
        |
   User Roles


                     |
                  AI Services
          (Voice Assistant + Analysis)
```

---

# 🛠️ Tech Stack

## Backend

* Node.js
* TypeScript
* Express.js
* Firebase Admin SDK
* Firebase Cloud Functions

## Database

* Firebase Firestore

Used for:

* Users
* Job positions
* Applications
* AI analysis results

## Storage

* Firebase Storage

Used for:

* Candidate resumes
* Uploaded documents

## Authentication

* Firebase Authentication
* Token based API authorization
* Role-based access control

## AI Integration

The backend integrates AI capabilities for:

### 1. AI Voice Assistant

Purpose:

* Convert candidate voice responses into structured application data
* Extract required fields automatically
* Assist candidates during application completion

### 2. AI Candidate Analysis

Purpose:

* Analyze candidate applications
* Generate candidate-job match score
* Provide recruiter recommendations

AI output includes:

* Match score
* Recommendation
* Candidate strengths
* Skill gaps
* Interview questions
* Reasoning

---

# 📂 Project Structure

```
functions/

│
├── src/
│
│   ├── routes/
│   │   ├── applications.ts
│   │   ├── positions.ts
│   │   └── voice.ts
│   │
│   ├── services/
│   │   ├── applicationsService.ts
│   │   ├── positionsService.ts
│   │   └── aiService.ts
│   │
│   ├── middleware/
│   │   └── auth.ts
│   │
│   ├── firebase.ts
│   ├── app.ts
│   └── server.ts
│
├── seed/
│
├── package.json
└── tsconfig.json
```

---

# 🔐 Authentication & Authorization

All protected APIs require a Firebase ID token.

Request example:

```
Authorization: Bearer <firebase-id-token>
```

The backend:

1. Verifies Firebase token
2. Gets user UID
3. Checks Firestore user role
4. Allows or rejects request

Roles:

```
user
admin
```

---

# 👤 User Creation Flow

When a new user signs up:

```
Firebase Authentication
          |
          |
onAuthUserCreated Trigger
          |
          |
Creates users/{uid}
          |
          |
role = user
```

Admin accounts can be created by updating:

```
users/{uid}

role: "admin"
```

in Firestore.

---

# 📌 REST API Documentation

## Positions API

---

## Get All Positions

```
GET /positions
```

Returns all available job positions.

Authentication:

Required

Response:

```json
{
 "positions":[
   {
    "id":"123",
    "title":"React Developer",
    "department":"Engineering"
   }
 ]
}
```

---

## Get Position By ID

```
GET /positions/:id
```

Returns a single job position.

---

## Create Position

```
POST /positions
```

Admin only.

Creates a new job opening.

Request:

```json
{
"title":"Backend Developer",
"level":"Senior",
"department":"Engineering",
"location":"Remote",
"salaryMin":10,
"salaryMax":18,
"description":"Node.js developer role"
}
```

---

## Delete Position

```
DELETE /positions/:id
```

Admin only.

Removes a job position from Firestore.

---

# Applications API

---

## Submit Application

```
POST /applications
```

Candidate submits application.

Content type:

```
multipart/form-data
```

Includes:

* Candidate details
* Position ID
* Resume file

Flow:

```
Candidate
    |
POST Application
    |
Validate Data
    |
Upload Resume
    |
Save Firestore Document
```

---

## Get Candidate Applications

```
GET /applications/me
```

Returns logged-in user's applications.

---

## Check Existing Application

```
GET /applications/check/:positionId
```

Prevents duplicate applications.

---

## Admin Application List

```
GET /applications
```

Admin only.

Returns complete hiring pipeline.

---

## Update Application Status

```
PATCH /applications/:id/status
```

Admin only.

Example:

```json
{
 "status":"Shortlisted"
}
```

Available statuses:

```
Pending
Under Review
Shortlisted
Rejected
```

---

# 🎙️ Voice Assistant API

## Extract Application Information

```
POST /voice/extract
```

Receives:

```json
{
 "transcript":"I have 3 years React experience"
}
```

AI extracts:

```json
{
 "field":"totalExperience",
 "value":3
}
```

The extracted information is automatically used to complete application forms.

---

# 🤖 AI Analysis Flow

Application analysis pipeline:

```
Candidate Application
          |
          |
Resume + Details
          |
          |
AI Processing
          |
          |
Candidate Insights
          |
          |
Recruiter Dashboard
```

Generated insights:

* Match percentage
* Recommendation
* Strengths
* Weaknesses
* Interview questions

---

# 🗄️ Firestore Collections

## Users

```
users

 uid

 firstName
 lastName
 email
 role
```

---

## Positions

```
positions

 positionId

 title
 department
 location
 level
 salaryMin
 salaryMax
 description
 postedOn
```

---

## Applications

```
applications

 applicationId

 userId
 positionId
 candidate details
 resumeUrl
 status
 aiMatch
 appliedOn
```

---

# ⚙️ Local Development Setup

## Install Dependencies

```bash
npm install
```

---

## Environment Variables

Create:

```
.env
```

Example:

```
PORT=8080
FIREBASE_PROJECT_ID=your-project-id
```

---

## Build TypeScript

```bash
npm run build
```

---

## Start Backend

```bash
npm start
```

Server:

```
http://localhost:8080
```

---

# 🧪 Testing

Run:

```bash
npm test
```

Tests cover:

* Authentication validation
* Role permissions
* Application validation
* Duplicate application prevention
* Firestore operations
* Resume upload handling

---

# 🚀 Deployment


## Render Deployment

Build Command:

```
npm install && npm run build
```

Start Command:

```
npm start
```

Environment variables:

```
PORT=8080
FIREBASE_PROJECT_ID=<project-id>
```

---

# 🔒 Security Features

Implemented:

✅ Firebase token verification
✅ Admin-only APIs
✅ Firestore security rules
✅ Protected resume storage
✅ Input validation
✅ Duplicate application prevention
✅ Secure API communication

