# Sankaralingam Full-Stack Portfolio Website

A complete, responsive, database-connected full-stack portfolio website built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, and Supabase (PostgreSQL + Authentication + Storage + Row Level Security)**.

---

## Project Structure

```text
sankaralingam-mb/
├── frontend/
│   ├── index.html          # Public portfolio website
│   ├── css/
│   │   └── styles.css      # Light/Dark theme, responsive layout, print styles
│   ├── js/
│   │   └── main.js         # Fetches live data from REST API & handles contact form
│   └── assets/
│       └── favicon.svg     # Site icon
├── admin/
│   ├── dashboard.html      # Secure Admin Login & Management Dashboard
│   ├── admin.css           # Admin dashboard styles
│   └── admin.js            # Admin CRUD operations, image/PDF uploads, settings
├── backend/
│   ├── server.js           # Express server & static hosting
│   ├── config/
│   │   ├── env.js          # Environment variable loader & validation
│   │   └── supabase.js     # Supabase client & Storage upload/delete helpers
│   ├── middleware/
│   │   ├── auth.js         # Verifies Supabase JWT & active admin role
│   │   ├── upload.js       # Multer file upload validation (images & PDFs)
│   │   ├── validate.js     # Input sanitization & URL/email/UUID checks
│   │   └── errorHandler.js # Centralized JSON error handling
│   ├── controllers/        # Business logic for auth, profile, projects, etc.
│   ├── routes/             # REST API endpoints (/api/...)
│   └── scripts/
│       ├── createAdmin.js  # CLI tool to create your first Admin account
│       └── checkDb.js      # CLI tool to verify Supabase tables & Storage bucket
├── database/
│   └── schema.sql          # Full SQL schema, RLS security policies, Storage bucket & seed data
├── .env.example            # Template for environment variables
├── .gitignore
├── package.json
└── README.md
```

---

## Step-by-Step Setup Guide (Beginner Friendly)

### Step 1: Install Required Software
1. **Node.js (v18 or newer)**: Download the **LTS** version from [https://nodejs.org](https://nodejs.org) and install it.
2. **VS Code**: Download from [https://code.visualstudio.com](https://code.visualstudio.com).
3. Open this project folder in VS Code (`File -> Open Folder...`).
4. Open the VS Code Terminal (`Terminal -> New Terminal`, or press `` Ctrl + ` ``).

### Step 2: Install Project Packages
In the VS Code terminal, run:
```bash
npm install
```

### Step 3: Create Your Supabase Project & Database
1. Go to [https://supabase.com](https://supabase.com) and sign in (free tier works great).
2. Click **New Project**, choose a project name (for example `sankaralingam-portfolio`), set a strong database password, and click **Create new project**.
3. Wait ~1–2 minutes for Supabase to finish setting up your project.
4. In the left sidebar, click **SQL Editor** -> **New query**.
5. Open the file `database/schema.sql` in VS Code, copy **all** of its contents, paste it into the Supabase SQL Editor, and click **Run**.
   - This creates all 10 tables (`admin_users`, `profile_info`, `projects`, `skills`, `achievements`, `education`, `experience`, `research_publications`, `contact_messages`, `website_settings`), enables Row Level Security (RLS), creates the `portfolio-media` Storage bucket, and adds your initial portfolio content.

### Step 4: Configure Environment Variables (`.env`)
1. In Supabase, go to **Project Settings** (gear icon at bottom-left) -> **API**.
2. Find these three values:
   - **Project URL** (`SUPABASE_URL`)
   - **anon public** key (`SUPABASE_ANON_KEY`)
   - **service_role** secret key (`SUPABASE_SERVICE_ROLE_KEY`) — *Never share this key or put it in frontend code.*
3. In VS Code, copy `.env.example` and rename the copy to `.env`.
4. Paste your three Supabase values into `.env`:
```env
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
SUPABASE_STORAGE_BUCKET=portfolio-media
COOKIE_SECURE=false
```

### Step 5: Verify Database Connection & Create Your Admin Account
1. Verify all Supabase tables and the Storage bucket are ready:
   ```bash
   npm run check-db
   ```
2. Create your secure Admin Login account:
   ```bash
   npm run create-admin
   ```
   Follow the prompts to enter your name, admin email, and a strong password (at least 8 characters).

### Step 6: Start the Website Locally
Run:
```bash
npm run dev
```
(Or `npm start` for normal run without auto-restart.)

Open your browser:
- **Public Portfolio**: [http://localhost:3000](http://localhost:3000)
- **Admin Dashboard**: [http://localhost:3000/admin/dashboard.html](http://localhost:3000/admin/dashboard.html)

---

## REST API Endpoints Summary

| Resource | Public Endpoints | Admin-Only Endpoints (Requires Login) |
|---|---|---|
| Health & Portfolio | `GET /api/health`, `GET /api/portfolio` | — |
| Auth | `POST /api/auth/login`, `POST /api/auth/logout` | `GET /api/auth/me`, `POST /api/auth/change-password` |
| Profile & Resume | `GET /api/profile` | `PUT /api/profile`, `POST/DELETE /api/profile/photo`, `POST/DELETE /api/profile/resume` |
| Projects | `GET /api/projects` | `POST /api/projects`, `PUT /api/projects/:id`, `DELETE /api/projects/:id` |
| Skills | `GET /api/skills` | `POST /api/skills`, `PUT /api/skills/:id`, `DELETE /api/skills/:id` |
| Achievements | `GET /api/achievements` | `POST /api/achievements`, `PUT /api/achievements/:id`, `DELETE /api/achievements/:id` |
| Education | `GET /api/education` | `POST /api/education`, `PUT /api/education/:id`, `DELETE /api/education/:id` |
| Experience | `GET /api/experience` | `POST /api/experience`, `PUT /api/experience/:id`, `DELETE /api/experience/:id` |
| Research | `GET /api/research` | `POST /api/research`, `PUT /api/research/:id`, `DELETE /api/research/:id` |
| Contact Messages | `POST /api/contact` | `GET /api/contact`, `PATCH /api/contact/:id/read`, `DELETE /api/contact/:id` |
| Settings & Backup | `GET /api/settings` | `PUT /api/settings`, `GET /api/admin/overview`, `GET /api/admin/export` |

---

## Deployment Instructions (Vercel, Render, or Railway)

### Option A: Deploy on Vercel (Recommended for your existing GitHub + Vercel repo)
This repository includes `vercel.json` and `api/index.js` so Vercel serves both your HTML frontend/admin pages and your Express REST API together:

1. Push your project to GitHub (make sure `.env` is **not** committed — `.gitignore` already excludes it).
2. Open your project in [Vercel](https://vercel.com) -> **Settings** -> **Environment Variables** and add:
   - `NODE_ENV=production`
   - `SUPABASE_URL=...`
   - `SUPABASE_ANON_KEY=...`
   - `SUPABASE_SERVICE_ROLE_KEY=...`
   - `SUPABASE_STORAGE_BUCKET=portfolio-media`
   - `CORS_ORIGIN=https://your-project-name.vercel.app`
3. Deploy (or trigger **Redeploy**). Your public site works at `/` and your Admin Dashboard works at `/admin/dashboard.html`.

> **Note on uploads on Vercel:** Vercel serverless requests have a ~4.5 MB request body limit, so keep uploaded images/PDFs under ~4 MB on Vercel (or use Option B below for full 10 MB uploads).

### Option B: Deploy on Render or Railway (Supports up to 10 MB uploads)

1. Push your project to GitHub (make sure `.env` is **not** committed — `.gitignore` already excludes it).
2. Create a new **Web Service** on [Render](https://render.com) or [Railway](https://railway.app) connected to your GitHub repository.
3. Set:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add your Environment Variables in the host's dashboard:
   - `NODE_ENV=production`
   - `CORS_ORIGIN=https://your-deployed-domain.onrender.com`
   - `COOKIE_SECURE=true`
   - `SUPABASE_URL=...`
   - `SUPABASE_ANON_KEY=...`
   - `SUPABASE_SERVICE_ROLE_KEY=...`
   - `SUPABASE_STORAGE_BUCKET=portfolio-media`
5. Deploy! Your public site and `/admin/dashboard.html` will work automatically on your live HTTPS URL.
