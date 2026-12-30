# Putting AlgoForge online

Do these in order. Never commit passwords, keys or `.env` files.

## 1. GitHub
From the `algoforge` folder, follow the commands in `README.md`, then check that both jobs pass under the **Actions** tab.

## 2. Supabase (database)
1. Create a project and save the database password.
2. Choose **Connect** and copy the **Session pooler** connection string.
3. Put your password into it. Characters such as `@` or `#` must be URL-encoded (`%40`, `%23`).

## 3. Render (backend)
1. Choose **New > Blueprint** and pick your repository. It reads `render.yaml`.
2. Set `DATABASE_URL` to the Supabase string.
3. Set `FRONTEND_URL` to a temporary value such as `http://localhost:5173`.
4. When it is live, open `https://YOUR-API.onrender.com/docs`. You should see the API list.

## 4. Vercel (frontend)
1. Import the repository and set **Root Directory** to `frontend`.
2. Add `VITE_API_URL` with your Render address, without a trailing slash.
3. Deploy, then copy the site address.

## 5. Connect them
On Render, set `FRONTEND_URL` to the exact Vercel address, without a trailing slash, and redeploy.

## 6. Make yourself admin
Register on your live site. Then, on your own computer, in `backend` with the virtual environment active:

    DATABASE_URL="your-supabase-string" python make_admin.py you@example.com

On Windows PowerShell, set `$env:DATABASE_URL="..."` first, then run the Python command.

## If something fails
- **"Can't reach the server"**: check `VITE_API_URL` and `FRONTEND_URL`. Vercel needs a redeploy after changing a variable.
- **First request is very slow**: a free Render service sleeps when unused.
- **Render cannot start**: read its log. A wrong `DATABASE_URL` is a good first thing to check.
- **Page works but the code editor does not load**: it downloads from a CDN, so check your network or ad blocker.
