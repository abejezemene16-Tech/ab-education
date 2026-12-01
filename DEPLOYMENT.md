


# AB Education — Production Deployment Guide

This guide walks through deploying the **AB Education** full-stack platform across three production services:
1. **MySQL Database** → Managed Cloud MySQL (**Aiven**, **Railway**, or **PlanetScale/TiDB**)
2. **Backend REST API (Node.js + Express)** → **Render** (or **Railway**)
3. **Frontend Web Application (React 19 + Vite)** → **Vercel**

---

## Production Architecture Overview

```text
[ Browser / Mobile User ]
          │  HTTPS
          ▼
[ Vercel (React 19 + Vite SPA) ]  ◄── client/vercel.json handles React Router rewrites
          │  HTTPS REST API (VITE_API_URL + Bearer JWT)
          ▼
[ Render / Railway (Node.js + Express API) ]
          │  MySQL2 Connection Pool (TLS/SSL)
          ▼
[ Managed Cloud MySQL (ab_education) ]  ◄── Imported from server/database/ab_education_export.sql
```

---

## Pre-Deployment Checklist

Before deploying, verify all items locally from the `ab-education/` root directory:

- [ ] **Lint & Build Pass:**
  ```bash
  cd client
  npm run lint
  npm run build
  cd ..
  ```
- [ ] **Database Export Up to Date:** `server/database/ab_education_export.sql` contains all 18 tables, 9 courses, deep study notes, exercises, and mastery exams.
- [ ] **Secrets Excluded from Git:** Run `git status` and confirm `server/.env` and `client/.env` are **not** tracked (only `.env.example` files are committed).
- [ ] **SPA Rewrite Present:** `client/vercel.json` exists in `client/`.
- [ ] **Repository Synced:** Latest commits are pushed to GitHub (`main` branch).

---

## Step 1: Provision & Seed Cloud MySQL Database

You can use **Railway MySQL** or **Aiven for MySQL** (both provide a free/starter tier compatible with `mysql2`).

### Option A: Using Railway MySQL (Fastest)
1. Create an account at [railway.app](https://railway.app) and click **New Project → Provision MySQL**.
2. Open the MySQL service → **Variables** tab and copy:
   - `MYSQLHOST`
   - `MYSQLPORT`
   - `MYSQLUSER`
   - `MYSQLPASSWORD`
   - `MYSQLDATABASE` (or create `ab_education`)

### Option B: Using Aiven for MySQL
1. Create a free MySQL service at [aiven.io](https://aiven.io).
2. Copy the **Host**, **Port**, **User**, **Password**, and **Database Name** from the Service Overview.

### Import `ab_education_export.sql` into Cloud MySQL
Run from Git Bash or MySQL Workbench (replace placeholders with your cloud credentials):

```bash
mysql -h <CLOUD_DB_HOST> -P <CLOUD_DB_PORT> -u <CLOUD_DB_USER> -p <CLOUD_DB_NAME> < server/database/ab_education_export.sql
```

*(Alternatively, connect to the cloud database using **MySQL Workbench** or **DBeaver** and execute `server/database/ab_education_export.sql`.)*

> **Important Note on `server/config/db.js` for Cloud MySQL:**
> Verify that `server/config/db.js` reads `port: Number(process.env.DB_PORT) || 3306` so non-default cloud ports work seamlessly. If your cloud provider requires SSL (such as Aiven), enable `ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined` in your `mysql2` pool config.

---

## Step 2: Deploy Backend API on Render

1. Sign in to [render.com](https://render.com) with your GitHub account.
2. Click **New + → Web Service** and select the **`ab-education`** repository.
3. Configure the service settings:

| Setting | Value |
| :--- | :--- |
| **Name** | `ab-education-api` |
| **Region** | Closest to your cloud database |
| **Branch** | `main` |
| **Root Directory** | `server` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `node server.js` |

4. Under **Environment Variables**, add the following keys (using your Cloud MySQL values and a freshly generated random `JWT_SECRET`):

| Key | Example / Description |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `5000` *(Render injects its own `PORT`, which `process.env.PORT \|\| 5000` reads automatically)* |
| `DB_HOST` | Your cloud MySQL host |
| `DB_PORT` | Your cloud MySQL port (e.g., `3306` or provider port) |
| `DB_USER` | Your cloud MySQL username |
| `DB_PASSWORD` | Your cloud MySQL password |
| `DB_NAME` | `ab_education` *(or your cloud DB name)* |
| `JWT_SECRET` | Strong 64-character random string (never reuse your local dev secret) |
| `CLIENT_URL` | `https://your-ab-education.vercel.app` *(update after Step 3)* |

5. Click **Create Web Service** and wait for the deployment log to show the server running.
6. Test your live API in a browser:
   ```text
   [https://ab-education-api.onrender.com/api/courses](https://ab-education-api.onrender.com/api/courses)
   ```
   You should receive a JSON response listing all **9 published courses**.

---

## Step 3: Deploy Frontend on Vercel

1. Sign in to [vercel.com](https://vercel.com) with your GitHub account.
2. Click **Add New → Project** and import the **`ab-education`** repository.
3. Configure the project settings:

| Setting | Value |
| :--- | :--- |
| **Framework Preset** | `Vite` |
| **Root Directory** | `client` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

4. Under **Environment Variables**, add:

| Key | Value |
| :--- | :--- |
| `VITE_API_URL` | `https://ab-education-api.onrender.com/api` *(use your exact Render URL + `/api`)* |

5. Click **Deploy**.
   - `client/vercel.json` automatically rewrites all client routes (`/(.*) -> /index.html`) so refreshing deep URLs like `/courses/1`, `/dashboard/student`, or `/verify/AB-2026-...` never throws a `404`.
6. Once live, copy your production Vercel URL (e.g., `https://ab-education.vercel.app`).

---

## Step 4: Finalize CORS Configuration

1. Return to your **Render** backend service → **Environment** tab.
2. Set `CLIENT_URL` to your exact Vercel URL (without a trailing slash):
   ```env
   CLIENT_URL=[https://ab-education.vercel.app](https://ab-education.vercel.app)
   ```
3. Ensure `server/server.js` allows `process.env.CLIENT_URL` in its `cors()` configuration:
   ```js
   app.use(
     cors({
       origin: process.env.CLIENT_URL || 'http://localhost:5173',
       credentials: true,
     })
   );
   ```
4. Save changes so Render redeploys with the updated CORS origin.

---

## Step 5: Post-Deployment Verification Checklist

Run through the full end-to-end user journey on your live production URL:

1. **Homepage & Catalog:** Verify all **9 courses** render with uncropped 16:9 banners, search filtering works, and Light/Dark mode toggles cleanly.
2. **Authentication:** Register a new student account, log out, and log back in.
3. **Interactive Lesson & Sandbox:** Enroll in a course, open a lesson, edit HTML/CSS/JS in the code editor, click **Run Code**, and verify the sandboxed preview updates.
4. **Auto-Graded Exercise:** Open a coding exercise, submit a solution, and confirm automated feedback and submission history are saved.
5. **Timed Quiz & Mastery Exam:** Complete a quiz, verify auto-grading, score calculation, and attempt history on `StudentDashboard`.
6. **QR-Verified Certificate:** Open an earned certificate, verify `/verify/:code` loads publicly in an incognito window, and confirm **Print / Save as PDF** produces a clean single-page A4 landscape diploma.
7. **Instructor & Admin Portals:** Log in as Instructor and Admin to confirm dashboards, curriculum management (`InstructorCourseManage`), and analytics load with zero console errors.
8. **Deep-Link Refresh:** Refresh directly on `/courses/1` and `/verify` to confirm `client/vercel.json` prevents `404` errors.

---

## Troubleshooting Common Deployment Issues

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| **CORS blocked in browser console** | `CLIENT_URL` on Render does not match Vercel URL (or has a trailing `/`) | Set `CLIENT_URL=https://your-app.vercel.app` exactly and redeploy backend |
| **`404 Not Found` on page refresh** | Missing SPA rewrite rules on Vercel | Verify `client/vercel.json` is inside `client/` and Root Directory is set to `client` |
| **API requests still hit `localhost:5000`** | `VITE_API_URL` missing or set after build | Add `VITE_API_URL` in Vercel Project Settings and trigger a **Redeploy** |
| **Database connection refused / timeout** | Cloud DB port or SSL not configured in `db.js` | Verify `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and SSL settings |
| **First API request takes 30–50s on Render Free Tier** | Render free instances spin down after 15 minutes of inactivity | Normal cold start behavior; refresh once or upgrade to an always-on instance |
| **Broken course banner images** | Wrong filename or case mismatch (Linux servers are case-sensitive) | Confirm filenames in `client/public/courses/` match `courses.thumbnail_url` exactly (e.g., `/courses/nodejs-backend.jpg`) |


































































<!-- The other DEPLOYMENT.md file  -->

<!-- ### ለ) ዋናው `ab-education/DEPLOYMENT.md` ፋይል



```markdown
# Deployment Guide — AB Education

Follow these steps to deploy **AB Education** to production using free/developer-tier cloud services.

---

## Step 1: Deploy MySQL Database (Aiven / TiDB Cloud / Railway)
1. Create a free MySQL database instance on **Aiven**, **TiDB Cloud**, or **Railway**.
2. Copy the connection details: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.
3. Import `server/database/ab_education_export.sql` using MySQL Workbench, DBeaver, or the provider's SQL console.

---

## Step 2: Deploy Backend API (Render)
1. Push your latest code to GitHub.
2. Go to [Render](https://render.com) → **New +** → **Web Service** → Connect your GitHub repository.
3. Configure service settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Add Environment Variables in Render:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `DB_HOST=<your-cloud-db-host>`
   - `DB_PORT=<your-cloud-db-port>`
   - `DB_USER=<your-cloud-db-user>`
   - `DB_PASSWORD=<your-cloud-db-password>`
   - `DB_NAME=<your-cloud-db-name>`
   - `JWT_SECRET=<strong-64-char-random-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
5. Deploy and copy your live backend URL (e.g., `https://ab-education-api.onrender.com`).

---

## Step 3: Deploy Frontend (Vercel)
1. Go to [Vercel](https://vercel.com) → **Add New Project** → Import your GitHub repository.
2. Configure project settings:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable:
   - `VITE_API_URL=https://<your-render-api>.onrender.com/api`
4. Deploy! (`client/vercel.json` is already configured so all React Router pages work on refresh.)

---

## Step 4: Final Cross-Origin Check
Update `CLIENT_URL` in Render to match your exact Vercel production URL (`https://your-app.vercel.app`) and redeploy the backend if needed. -->