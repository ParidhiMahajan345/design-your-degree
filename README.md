# NovaCrest — University Admission Portal

A full rebuild: React (Vite) frontend, Node/Express + PostgreSQL backend, JWT auth,
student application flow, admin review desk, and a targeted broadcast/notice system.

Every route in this app was tested end-to-end against a real PostgreSQL database
before delivery — registration, duplicate-email rejection, login, application
submit/edit/lock, admin filtering and search, approve/decline with notes, targeted
broadcasts, and both 401/403 auth failures. The frontend was also built for
production and served alongside the live backend to confirm they talk to each other.

## Structure

```
novacrest/
  server/   Express API (auth, applications, broadcasts)
  client/   React (Vite) frontend
```

## 1. Run it locally

### Backend

```bash
cd server
cp .env.example .env
# edit .env: set DATABASE_URL to a Postgres instance (local or free cloud, see below),
# set JWT_SECRET to any long random string, set ADMIN_EMAIL/ADMIN_PASSWORD
npm install
npm run seed     # creates your admin account
npm start        # runs on http://localhost:5000 (creates tables automatically)
```

### Frontend

```bash
cd client
cp .env.example .env
# edit .env: set VITE_API_URL to your backend's /api URL, e.g. http://localhost:5000/api
npm install
npm run dev       # runs on http://localhost:5173
```

Register a student account from the site, and log in as admin with the
ADMIN_EMAIL/ADMIN_PASSWORD you set in `server/.env`.

## 2. Host it for free

This gets you a live URL with zero monthly cost, using three free tiers:

### Step A — Database: Neon or Supabase (free Postgres)

1. Create a free project at [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com).
2. Copy the connection string it gives you (starts with `postgres://...`).
   That's your `DATABASE_URL`.

### Step B — Backend: Render (free web service)

1. Push this repo to GitHub.
2. On [render.com](https://render.com), create a new **Web Service** from your repo,
   root directory `server`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add environment variables: `DATABASE_URL` (from Step A), `JWT_SECRET` (any long
   random string), `CLIENT_ORIGIN` (your frontend URL from Step C — you can add this
   after Step C and redeploy), `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
5. Deploy. Once live, open a shell on the service (or run once locally pointed at
   the same `DATABASE_URL`) and run `npm run seed` to create your admin account.
6. Note your backend's public URL, e.g. `https://novacrest-api.onrender.com`.

   Free-tier note: Render's free web services sleep after inactivity and take a
   few seconds to wake on the next request — expected on a $0 plan, not a bug.

### Step C — Frontend: Vercel or Netlify (free static hosting)

1. On [vercel.com](https://vercel.com) (or Netlify), import the same repo,
   root directory `client`.
2. Build command: `npm run build`. Output directory: `dist`.
3. Add environment variable `VITE_API_URL` set to `https://<your-render-url>/api`.
4. Deploy. You'll get a live URL, e.g. `https://novacrest.vercel.app`.
5. Go back to Render and set `CLIENT_ORIGIN` to this exact URL, then redeploy the
   backend so CORS allows it.

That's it — a live, free, full-stack deployment.

## Notes

- One application per student account; once an admin approves or declines it, the
  student can no longer edit it (admin can reopen it for review if needed).
- Broadcasts can target everyone, or just students in one status bucket
  (pending/approved/rejected).
- Passwords are hashed with bcrypt; sessions are JWTs valid for 7 days.
