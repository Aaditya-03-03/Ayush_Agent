# Migration to Node.js + Firebase - Setup Guide

This guide helps you set up the new Node.js backend with Firebase authentication.

## Prerequisites

1. **Firebase Project** - You should already have this
2. **Node.js 18+** installed
3. **Python 3.9+** with virtual environment (existing agents)

## Step 1: Firebase Configuration

### Get Firebase Admin Credentials

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Project Settings** (gear icon) → **Service Accounts**
4. Click **Generate New Private Key**
5. Save the JSON file

### Get Firebase Web Configuration

1. In Firebase Console, go to **Project Settings** → **General**
2. Scroll to "Your apps" section
3. If you haven't added a web app, click "Add app" → Web
4. Copy the Firebase configuration values

## Step 2: Backend Setup

###  1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Configure Backend Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and fill in:

```env
# Server
NODE_ENV=development
PORT=8000

# Database
DATABASE_URL=sqlite:./database.sqlite

# Firebase Admin SDK (from service account JSON)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Key-Here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# Python Agent Configuration
PYTHON_EXECUTABLE=../mum/Scripts/python.exe
PYTHON_SCRIPT_PATH=./python_agents/run_pipeline.py

# API Keys (same as before)
GROQ_API_KEY=your-groq-api-key
ICD_CLIENT_ID=your-icd-client-id
ICD_CLIENT_SECRET=your-icd-client-secret
```

**Important:** Format the private key correctly - replace actual newlines with `\n`

### 3. Run Database Migrations

```bash
npm run migrate
```

### 4. Start Backend Server

```bash
npm run dev
```

You should see:
```
✅ Firebase Admin initialized successfully
✅ Database connection established successfully
✅ Database synchronized
Server running on: http://localhost:8000
```

## Step 3: Frontend Setup

### 1. Install Frontend Dependencies

```bash
cd frontend
npm install
npm install firebase
```

### 2. Configure Frontend Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and fill in Firebase web config:

```env
# API Base URL
VITE_API_BASE_URL=http://localhost:8000/api

# Firebase Configuration (from Firebase Console)
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

### 3. Start Frontend

```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## Step 4: Test the Application

1. **Register a new user**
   - Go to http://localhost:5173
   - Click "Sign up"
   - Create account with email/password or Google

2. **Create a patient**
   - After login, click "+ Add Patient"
   - Enter patient details (Format: AYUSH ID = AY00001)

3. **Run diagnosis pipeline**
   - Select a patient
   - Enter clinical text (e.g., "Patient has Vataja Jwara")
   - Click "Run Pipeline"
   - Watch the agent progress in real-time

## Troubleshooting

### Firebase Errors

**Error:** "Firebase credentials are not properly configured"
- **Fix:** Check that all three Firebase env variables are set in backend `.env`
- Verify private key formatting (newlines as `\n`)

**Error:** "Firebase client SDK error"
- **Fix:** Check frontend Firebase config in `.env`
- Ensure all VITE_FIREBASE_* variables are set

### Python Agent Errors

**Error:** "Failed to spawn Python process"
- **Fix:** Verify `PYTHON_EXECUTABLE` path in backend `.env`
- Test Python path: `../mum/Scripts/python.exe --version`

**Error:** "Module not found" from Python
- **Fix:** Ensure Python virtual environment has all dependencies
- Run: `pip install -r requirements.txt` in Python venv

### Database Errors

**Error:** "SQLITE_CANTOPEN"
- **Fix:** Ensure backend directory exists and is writable
- Run `npm run migrate` again

### API Errors

**Error:** "Network error" or "CORS error"
- **Fix:** Ensure backend is running on port 8000
- Check `VITE_API_BASE_URL` in frontend `.env`
- Verify `CORS_ORIGIN` in backend `.env`

## Key Differences from Django Backend

| Feature | Django (Old) | Node.js (New) |
|---------|--------------|---------------|
| Auth | JWT tokens | Firebase ID tokens |
| Login field | Username | Email |
| Token storage | localStorage | Firebase SDK (automatic) |
| Token refresh | Manual | Automatic (Firebase) |
| Password validation | Django | Firebase (min 6 chars) |
| Google OAuth | Backend handled | Firebase handled |

## User Migration Notes

- **Existing users must re-register** - password hashes cannot be migrated
- User data (patients, diagnoses) can be preserved if using same database
- Recommend users use Google OAuth for easier migration

## Next Steps

1. Test all features end-to-end
2. Deploy backend to Railway/Render
3. Deploy frontend to Vercel
4. Update production environment variables
5. Configure Firebase authentication for production domain

## Need Help?

Check the detailed README files:
- Backend: `backend/README.md`
- Implementation plan: `implementation_plan.md`
