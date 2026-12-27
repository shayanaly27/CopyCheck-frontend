# CopyCheck backend

FastAPI API for the CopyCheck frontend. It stores users, classes, assignments, check runs, and comparison scores in PostgreSQL (or SQLite for a simple local run). PDF files can use local storage during development or a private Supabase Storage bucket in deployment. An MPI job uses `mpi4py` to compare each submission pair in parallel.

## Current API surface

- `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- `GET/POST /api/v1/courses`, `GET /api/v1/courses/{id}`
- `POST/GET /api/v1/courses/{id}/students`
- `GET/POST /api/v1/assignments`, `GET /api/v1/assignments/{id}`, `PATCH /api/v1/assignments/{id}/status`
- `POST /api/v1/assignments/{id}/submissions` (PDF upload), `GET /api/v1/assignments/{id}/submissions`
- `GET /api/v1/submissions/{id}/file`
- `POST /api/v1/assignments/{id}/checks`, `GET /api/v1/checks/{id}`, `GET /api/v1/checks/{id}/pairs`
- `GET /api/v1/results/me`
- `GET /api/v1/health`

Interactive API docs are served at `/docs`.

## Run with Docker (recommended on Windows)

Docker Compose runs PostgreSQL, FastAPI, and MPICH together, which avoids installing an MPI runtime directly on Windows.

```powershell
docker compose up --build
```

Then open `http://localhost:10000/docs`. The API health endpoint is `http://localhost:10000/api/v1/health`.

Create the first teacher account in another terminal:

```powershell
docker compose exec api python -m app.cli create-teacher --email teacher@example.edu --name "Teacher Name"
```

The command prompts for the password without placing it in shell history. Teachers create student accounts from the authenticated API and enroll them in a class.

## Run the API directly

Python 3.12 and a compatible MPI runtime (`mpiexec`) are required to run comparison jobs. Use Docker on Windows if you do not already have an MPI runtime.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 10000
```

The default direct-run database is SQLite and file storage is local. Set `DATABASE_URL` to PostgreSQL and `STORAGE_BACKEND=supabase` when using Supabase. For local mode, `UPLOAD_DIR` must be writable.

## Render deployment

Create a Supabase project, then create a **private** Storage bucket named `copycheck-submissions` (or set `SUPABASE_STORAGE_BUCKET` to the bucket name you chose). Set its file size limit to at least the API's `MAX_UPLOAD_MB` value. Copy the project's API URL and server-side service role key from Supabase settings. Keep the service role key only in Render environment variables; never put it in the frontend or commit it.

Use the Supabase Postgres connection string as `DATABASE_URL`. Prefer the **Session pooler** connection string for a long-running SQLAlchemy API. Include `sslmode=require` if it is not already present. Do not use the Supabase anon/publishable key for the backend database or storage operations.

Create a Docker Web Service on Render using this repository and `backend/Dockerfile`. Set the service root directory to `backend`, use `/api/v1/health` as the health check, and add these environment variables in the Render dashboard:

- `DATABASE_URL`: the Supabase Postgres connection string (keep it private)
- `JWT_SECRET`: a long, random value created for production
- `CORS_ORIGINS`: the exact deployed frontend origin, for example `https://your-copycheck.vercel.app`
- `STORAGE_BACKEND`: `supabase`
- `SUPABASE_URL`: the Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: the Supabase service role key
- `SUPABASE_STORAGE_BUCKET`: `copycheck-submissions`
- `MAX_UPLOAD_MB`: `10`
- `MAX_MPI_PROCESSES`: `8`

The Render service does not need a persistent disk for submissions when Supabase Storage is configured. Render's free web service can sleep when idle, so the first request after inactivity may take about a minute. Supabase's free plan has limited database and file-storage quotas; keep the class demo PDFs small and monitor usage. Do not commit `.env` or database credentials.

Create the first teacher account by opening a Render Shell for the service and running:

```sh
python -m app.cli create-teacher --email teacher@example.edu --name "Teacher Name"
```

## MPI comparison behavior

The first implementation extracts selectable text with `pypdf`, normalizes tokens, and calculates Jaccard similarity over five-token shingles. MPI distributes the document pairs over the requested process count. The score is a review signal, not a finding of misconduct. Image-only/scanned PDFs are rejected because OCR is not included.

Check jobs are queued as FastAPI background tasks in the API process. If the service restarts during a check, that in-memory task can stop; the persisted run will show `running` or `queued` until a teacher starts another run. For a larger deployment, move check execution to a dedicated persistent worker and move PDFs to shared object storage.

## Frontend connection

The existing frontend is intentionally unchanged. It needs to call this API with `Authorization: Bearer <access_token>`, use the deployed API origin, and map its current demo data/actions to these routes. Configure `CORS_ORIGINS` with the actual Vercel site origin before making browser requests.

