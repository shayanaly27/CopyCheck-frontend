# CopyCheck frontend

The frontend uses the FastAPI service in `backend/` for authentication, courses, assignments, PDF submissions, and originality results.

## Local setup

1. Start the API and MPI runtime from the repository root with `docker compose -f backend/compose.yaml up --build`.
2. Copy `.env.example` to `.env.local` (the default points to the local API).
3. Run `npm install` once, then `npm run dev`.
4. Create a teacher through the backend CLI: `docker compose -f backend/compose.yaml exec api python -m app.cli create-teacher --email teacher@example.edu --name "Teacher Name"`.
5. Sign in with that teacher account. Teachers can create classes and student accounts from the app.

The frontend API origin is `NEXT_PUBLIC_API_URL`. For Vercel, set it to the deployed API URL ending in `/api/v1`. On the API service, set `CORS_ORIGINS` to the exact Vercel origin. Keep the database URL and JWT secret private in Render environment settings.
