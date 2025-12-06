# AYUSHAgent - Node.js Backend

Node.js backend for AYUSHAgent with Firebase authentication and Python agent integration.

## Features

- 🔥 Firebase Authentication (Email/Password + Google OAuth)
- 🗄️ SQLite database with Sequelize ORM
- 🐍 Python LangGraph agent integration
- 🚀 Express.js REST API
- ✅ Input validation with express-validator
- 🔒 Secure user-scoped data access

## Prerequisites

- Node.js 18+ installed
- Python 3.9+ with virtual environment (for AI agents)
- Firebase project with Admin SDK credentials
- All Python dependencies from `requirements.txt` installed

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and fill in your credentials:

- **Firebase credentials** from Firebase Console → Project Settings → Service Accounts
- **Python paths** pointing to your Python virtual environment
- **API keys** for Groq and ICD-11

### 3. Run Database Migrations

```bash
npm run migrate
```

This will create all necessary database tables.

### 4. Start the Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

Server will start on `http://localhost:8000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/google` - Google OAuth (handled in frontend)

### User
- `GET /api/me` - Get current user info

### Patients
- `GET /api/patients` - List patients
- `POST /api/patients` - Create patient
- `GET /api/patients/:id` - Get patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### Diagnoses
- `GET /api/diagnoses` - List diagnoses
- `POST /api/diagnoses` - Create diagnosis
- `GET /api/diagnoses/:id` - Get diagnosis
- `PATCH /api/diagnoses/:id` - Update diagnosis (manual review)
- `DELETE /api/diagnoses/:id` - Delete diagnosis

### Pipeline
- `POST /api/run_pipeline` - Execute AI agent pipeline

## Database Schema

### Users
```sql
- id (UUID, primary key)
- firebaseUid (string, unique)
- email (string, unique)
- username (string)
- displayName (string)
- createdAt, updatedAt
```

### Patients
```sql
- id (integer, primary key)
- userId (UUID, foreign key)
- name (string)
- ayushId (string, unique) - Format: AYNNNNN
- age (integer)
- createdAt, updatedAt
```

### Diagnoses
```sql
- id (integer, primary key)
- patientId (integer, foreign key)
- ayushTerm (string)
- icdCode (string)
- confidenceScore (float, 0.0-1.0)
- rawText (text)
- createdAt, updatedAt
```

### AuditLogs
```sql
- id (integer, primary key)
- action (string)
- details (JSON)
- timestamp (datetime)
```

## Python Integration

The Node.js backend spawns Python processes to execute the AI agent pipeline. The Python agents remain completely unchanged from the Django version.

**Flow:**
1. Node.js receives pipeline request
2. Spawns Python process with `run_pipeline.py`
3. Passes JSON input via stdin
4. Python executes LangGraph pipeline
5. Returns JSON result via stdout
6. Node.js saves result to database

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js     # Sequelize config
│   │   └── firebase.js     # Firebase Admin SDK
│   ├── middleware/
│   │   ├── auth.js         # Firebase auth middleware
│   │   └── errorHandler.js # Error handling
│   ├── models/
│   │   ├── User.js
│   │   ├── Patient.js
│   │   ├── Diagnosis.js
│   │   └── AuditLog.js
│   ├── routes/
│   │   ├── auth.js         # Auth endpoints
│   │   ├── user.js         # User endpoints
│   │   ├── patients.js     # Patient CRUD
│   │   ├── diagnoses.js    # Diagnosis CRUD
│   │   └── pipeline.js     # Pipeline execution
│   ├── services/
│   │   └── pythonAgent.js  # Python process spawner
│   ├── scripts/
│   │   └── migrate.js      # DB migration script
│   └── server.js           # Express app entry point
├── package.json
├── .env.example
└── README.md
```

## Development Tips

### Testing API Endpoints

Use Thunder Client, Postman, or curl:

```bash
# Register user (handled by Firebase in frontend)
# Login returns ID token from Firebase

# Get current user
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
  http://localhost:8000/api/me

# Create patient
curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Patient","ayushId":"AY00001","age":30}' \
  http://localhost:8000/api/patients

# Run pipeline
curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"patient_id":1,"raw_text":"Patient has Vataja Jwara"}' \
  http://localhost:8000/api/run_pipeline
```

### Database Reset

To reset the database:

```bash
rm database.sqlite
npm run migrate
```

### Viewing Logs

All Python agent logs are piped to Node.js console with `[Python stdout]` and `[Python stderr]` prefixes.

## Troubleshooting

### Firebase Authentication Errors

- Verify Firebase credentials in `.env`
- Check private key formatting (newlines should be `\n`)
- Ensure Firebase project has Auth enabled

### Python Pipeline Errors

- Verify `PYTHON_EXECUTABLE` path points to your virtual environment
- Check `PYTHON_SCRIPT_PATH` is correct
- Ensure all Python dependencies are installed
- Check Python agent environment variables (GROQ_API_KEY, ICD_CLIENT_ID, etc.)

### Database Errors

- Delete `database.sqlite` and run `npm run migrate`
- Check file permissions for SQLite database
- Verify Sequelize models are properly imported

## Migration from Django

See [implementation_plan.md](../implementation_plan.md) for detailed migration guide.

## License

MIT
