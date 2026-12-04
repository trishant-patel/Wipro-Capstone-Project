# Free Cloud Deployment Guide (No Card Required)

Deploy SkillConnect using **Aiven (MySQL)** + **Render (Backend)** + **Vercel (Frontend)**—all free tiers, no credit card needed.

---

## Step 1: Create Free MySQL Database on Aiven
1. Sign up at [aiven.io](https://aiven.io/) (no credit card required).
2. Click **Create service** → choose **MySQL** → select **Free Plan**.
3. Once status turns **Running**, copy these 5 values from the Overview tab:
   - `Host` → `DB_HOST`
   - `Port` → `DB_PORT`
   - `Database name` (usually `defaultdb`) → `DB_NAME`
   - `User` (`avnadmin`) → `DB_USER`
   - `Password` → `DB_PASSWORD`

*(Hibernate automatically creates the `users`, `courses`, and `enrollments` tables and seeds demo users & courses on startup.)*

---

## Step 2: Deploy All 4 Backend Services on Render
1. Sign up at [render.com](https://render.com/) with GitHub.
2. Click **New +** → **Blueprint** → connect `srijan-mahajan/Wipro-Capstone-Project`.
3. Render reads `render.yaml` and prompts you for the environment variables:
   - Enter your Aiven `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
   - Set the same `JWT_SECRET` (any 64-character Base64 string, e.g. `U2tpbGxDb25uZWN0V2lwcm9NaWxlc3RvbmVTZWNyZXRLZXkyMDI2Rm9ySldUQXV0aA==`) on `auth`, `course`, and `enrollment`.
   - Leave `AUTH_SERVICE_URL`, `COURSE_SERVICE_URL`, `ENROLLMENT_SERVICE_URL` as placeholders during creation, then once Render finishes creating the services, copy each service's `https://...onrender.com` URL into:
     - `skillconnect-enrollment` → `COURSE_SERVICE_URL`
     - `skillconnect-gateway` → `AUTH_SERVICE_URL`, `COURSE_SERVICE_URL`, `ENROLLMENT_SERVICE_URL`
4. Wait until `skillconnect-gateway` shows **Live** and opening `https://<your-gateway>.onrender.com/health` returns `{"status":"UP","service":"api-gateway"}`.

---

## Step 3: Deploy React Frontend on Vercel
1. Sign up at [vercel.com](https://vercel.com/) with GitHub.
2. Click **Add New → Project** → import `srijan-mahajan/Wipro-Capstone-Project`.
3. Set **Root Directory** to `frontend`.
4. Add Environment Variable:
   - Key: `VITE_API_BASE_URL`
   - Value: `https://<your-gateway>.onrender.com/api`
5. Click **Deploy**.
6. Your live website URL (e.g. `https://skillconnect-wipro.vercel.app`) is ready!
