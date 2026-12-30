# AlgoForge
Understand. Visualize. Experiment. Improve.

## Run it
You need Node.js 22.12+ and Python 3.10+. Use two terminals, both starting in this folder.

Backend:

    cd backend
    python -m venv .venv && source .venv/bin/activate    # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    alembic upgrade head
    uvicorn main:app --reload                            # API docs: http://localhost:8000/docs

Frontend:

    cd frontend
    npm install
    npm run dev

Make yourself admin after registering (in `backend`): `python make_admin.py you@example.com`

## Tests
    cd frontend && npm test && npm run build
    cd backend && python tests/test_api.py && python tests/test_migration.py

Browser tests, with both servers running and the backend environment active:

    pip install -r e2e/requirements.txt && playwright install chromium
    python e2e/test_app.py
    python e2e/test_admin.py     # creates and deletes sample content; use a local database

## Push to GitHub
    git init && git add . && git commit -m "AlgoForge"
    git branch -M main
    git remote add origin https://github.com/YOUR-NAME/algoforge.git
    git push -u origin main

To go online, follow `DEPLOY.md`.

## Features
Algorithm library, step-by-step visualizers (arrays, graphs, trees), data structures, hash table, greedy and dynamic programming, playground, efficiency lab with Python measurements and saved history, complexity charts, JavaScript practice, Code studio (Python, JavaScript, Java, C), quizzes, progress, accounts and admin.

## Optional: Judge0 sandbox
Set `JUDGE0_URL` and `JUDGE0_TOKEN` on the backend to judge added problems with hidden tests. Host Judge0 CE yourself, keep it updated and allow `wait=true`. It has been tested only with a stand-in.

## Known limits
- Built-in practice problems are checked in the browser, so their tests are visible.
- Without Judge0, Python runs in your browser; C and Java are sent to wandbox.org (not tested against the live service; in Java use `class Main`).
- The code editors download from a CDN and need internet.
- Login and run limits are kept in memory, so they reset when the server restarts.
- Some activity and quiz data from before you log in stays in the browser.
- No formal security audit or load test has been done.

Practice has ten built-in problems with search, level and topic filters, and the library shows difficulty labels.
