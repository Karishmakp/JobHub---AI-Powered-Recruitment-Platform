# TalentHub — AI Powered Job Application Portal

TalentHub is a full-stack AI-powered recruitment platform that simplifies the hiring process for both candidates and recruiters.

The platform allows candidates to discover open positions, apply with their resumes, and use an AI voice assistant to complete application forms. Recruiters/admins get a complete dashboard to manage job openings, review applications, update candidate status, and analyze candidate profiles using AI-powered insights.



# 🎯 Problem Statement

Traditional hiring processes are often time-consuming:

* Candidates spend a lot of time filling lengthy application forms.
* Recruiters manually review hundreds of applications.
* Finding suitable candidates requires significant effort.

TalentHub solves this by combining a modern job portal experience with AI assistance to automate candidate interaction and provide recruitment insights.

---

# ✨ Key Features

## 👨‍💻 Candidate Features

### Authentication

* Firebase Authentication
* Email/password login
* Google authentication
* Role-based access control

### Job Discovery

* View available positions
* Search and explore job openings
* View complete job descriptions

### Smart Application Process

Candidates can:

* Fill application forms
* Upload resumes
* Track applied positions
* Check application status

### AI Voice Application Assistant 🎙️

TalentHub includes an AI-powered voice assistant that helps candidates complete their application.

The assistant can:

* Understand candidate voice input
* Extract required information automatically
* Fill application fields
* Guide candidates through missing information

This improves accessibility and reduces the effort required to complete long forms.

---

# 🧑‍💼 Admin Features

## Admin Dashboard

Recruiters can:

* View hiring statistics
* Monitor applications
* Analyze candidate pipeline
* Track application status

Dashboard includes:

* Total applications
* Weekly application trends
* Position-wise applications
* Candidate experience distribution
* Status breakdown
* Location insights
* Salary expectation analysis

---

## Position Management

Admins can:

* Create new job positions
* View all created positions
* Delete outdated positions
* Manage job details

Each position is stored dynamically in Firestore.

---

## AI Candidate Analysis 🤖

TalentHub uses AI to analyze applications and provide recruitment assistance.

AI analysis includes:

* Candidate-job match score

* Recommendation:

  * Shortlist
  * Interview
  * Hold
  * Reject

* Candidate strengths

* Skill gaps

* Interview question suggestions

* Reasoning behind recommendations

AI is used as a decision-support tool to help recruiters review applications faster.

---

# 🏗️ System Architecture

```
                Candidate
                    |
                    |
              React Frontend
                    |
                    |
             Node.js API Backend
                    |
        ----------------------------
        |             |            |
   Firebase Auth   Firestore   Storage
                                  |
                              Resume Files


                    |
                  AI APIs
          (Voice Assistant + Resume Analysis)
```

---

# 🛠️ Tech Stack

## Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* React Router
* Recharts
* Firebase Authentication SDK

---

## Backend

* Node.js
* Express.js
* TypeScript
* Firebase Admin SDK

---

## Database & Storage

* Firebase Firestore
* Firebase Storage
* Firebase Authentication

---

## AI Technologies

AI is integrated into two major areas:

### 1. AI Voice Assistant

Used for:

* Voice-to-form interaction
* Extracting candidate information
* Guiding users during application completion

### 2. AI Candidate Analysis

Used for:

* Resume/application analysis
* Candidate matching
* Hiring recommendations
* Interview preparation assistance

---

# 📂 Project Structure

```
TalentHub/

│
├── src/
│   ├── pages/
│   ├── components/
│   ├── context/
│   ├── data/
│   └── utils/
│
├── functions/
│   ├── src/
│   │   ├── routes/
│   │   ├── services/
│   │   └── middleware/
│
├── firebase.json
├── firestore.rules
└── storage.rules
```

---

# ⚙️ Local Setup

## 1. Clone Repository

```bash
git clone <repository-url>

cd talenthub
```

---

# Frontend Setup

Install dependencies:

```bash
npm install
```

Create `.env`:

```
VITE_API_BASE_URL=<backend-url>
```

Run frontend:

```bash
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

# Backend Setup

Go to backend:

```bash
cd functions
```

Install dependencies:

```bash
npm install
```

Build:

```bash
npm run build
```

Start server:

```bash
npm start
```

Backend runs on:

```
http://localhost:8080
```

---

# Firebase Configuration

Required Firebase services:

Enable:

✅ Authentication
✅ Firestore Database
✅ Firebase Storage

Authentication providers:

* Email/password
* Google

---

# Database Collections

## Users

```
users
 |
 |-- uid
      |
      |-- firstName
      |-- lastName
      |-- email
      |-- role
```

Roles:

```
admin
user
```

## Positions

```
positions

 |
 |-- positionId

      title
      department
      location
      salaryRange
      description
      postedOn
```

## Applications

```
applications

 |
 |-- applicationId

      candidate information
      positionId
      resumeUrl
      status
      aiMatch
```

---

# Deployment

## Frontend Deployment

Can be deployed using:

* Firebase Hosting
* Vercel
* Netlify

Build:

```bash
npm run build
```

---

## Backend Deployment

Backend can be deployed using:

* Render
* Firebase Cloud Functions

Build:

```bash
npm run build
```

Start command:

```
npm start
```

---

# 🔐 Security

Implemented:

* Firebase authentication verification
* Protected API routes
* Role-based authorization
* Firestore security rules
* Secure resume storage

---

