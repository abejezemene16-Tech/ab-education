



### ለ) ዋናው `ab-education/DEPLOYMENT.md` ፋይል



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
Update `CLIENT_URL` in Render to match your exact Vercel production URL (`https://your-app.vercel.app`) and redeploy the backend if needed.