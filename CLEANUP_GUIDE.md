# Unnecessary Files After Migration

## Files/Directories That Can Be Safely Removed

### 1. Django Backend (LARGEST - ~100MB)
**Path:** `backend/ayush_project/` (except `run_pipeline.py` and `ayush_app/agents/`)

**What to keep:**
- ✅ `backend/ayush_project/run_pipeline.py` - Python wrapper for Node.js
- ✅ `backend/ayush_project/ayush_app/agents/` - All AI agent code
- ✅ `backend/ayush_project/ayush_app/data/` - Seed mappings CSV

**What to remove:**
- ❌ `backend/ayush_project/manage.py`
- ❌ `backend/ayush_project/ayush_project/` (Django settings)
- ❌ `backend/ayush_project/ayush_app/` (except agents/ and data/)
  - views.py, urls.py, models.py, serializers.py, admin.py, etc.
- ❌ `backend/ayush_project/db.sqlite3`
- ❌ `backend/ayush_project/requirements.txt` (duplicate of root)
- ❌ `backend/ayush_project/test_*.py` files

### 2. Google OAuth Library (No Longer Used)
**Path:** `frontend/node_modules/@react-oauth/`

This will be removed automatically when you remove the dependency from package.json

### 3. Old Environment Files
- ❌ `backend/ayush_project/.env` (if exists - now using backend/.env)

### 4. Migration Artifacts
- ❌ `backend/ayush_project/ayush_app/migrations/` (Django migrations not needed)

---

## Option 1: Keep Django as Backup (Recommended)

**Pros:**
- Can reference old code if needed
- Easy rollback if issues arise
- Minimal disk space (~50MB with cleanup)

**Action:** Remove only test files and database:
```bash
# Remove test files
rm backend/ayush_project/test_*.py
rm backend/ayush_project/db.sqlite3

# Remove migrations
rm -rf backend/ayush_project/ayush_app/migrations
```

---

## Option 2: Full Cleanup (Aggressive)

**Pros:**
- Clean project structure
- Reduced disk usage (~100MB saved)

**Cons:**
- Cannot easily reference old code
- Harder to rollback

**Action:** Remove entire Django app except agents:
```bash
# This will be done via script below
```

---

## Recommended Approach

I recommend **Option 1** - keep the Django backend as reference but clean up unnecessary files (tests, migrations, database).

Would you like me to:
1. **Keep Django backend** and just remove test files/database? (Safe)
2. **Remove Django backend** except agents and wrapper? (Aggressive)
3. **Manual review** - I'll show you exactly what will be deleted first?
