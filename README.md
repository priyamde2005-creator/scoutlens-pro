# ScoutLens Pro

**[Open the live demo](https://scoutlens-pro-preview.onrender.com/) · [Explore the code](./ScoutLens-Pro/) · [Try a sample resume](./ScoutLens-Pro/examples/)**

ScoutLens helps recruiters see why a resume matches a role. Open a candidate to see the exact lines behind each matched skill, check what needs a follow-up question, and compare shortlisted candidates side by side.

I built ScoutLens with React, FastAPI and PostgreSQL. The MiniLM matching model runs on the application server, so the core workflow needs no paid AI API.

## Try the demo in two minutes

1. Sign in with Google or create an account with a verified email. The free server may take a minute to wake up.
2. Choose **Data Analyst** to load 20 fictional candidates. No resume upload is needed.
3. Open **Meera Krishnan → Match**. Look for SQL, Excel and Python under **Resume evidence**. Check whether Tableau appears under **Skills to verify**.
4. Bookmark two candidates and select **Compare**. Switch to **Meaning only** to see how the ranking changes when you remove the skill checklist.

Use sample data for the demo. **Conversation** shows a simulated three-message exchange. It does not contact the sample candidates.

## How the ranking works

| Stage | Implementation |
| --- | --- |
| Read the resume | PyMuPDF extracts selectable text. Tesseract reads English scans, including JPG, PNG and scanned pages within a PDF. DOCX, TXT and CSV are also supported. |
| Find evidence | A skill dictionary and aliases identify direct mentions. The interface shows excerpts so the recruiter can check context. |
| Compare meaning | MiniLM converts the job and resume text into 384-dimensional vectors. Cosine similarity measures how closely they relate. |
| Support review | Blind review hides identifying fields. Recruiters can compare profiles, save interview notes, download a calendar event and export a report. |

The default score combines **65% skill coverage** and **35% semantic similarity**. For example, 80% coverage and 60% similarity give a score of **73/100**. Without a skill list the app uses similarity alone.

I kept both components visible because a missing keyword can mean several things. Someone who lists Power BI may have dashboard experience even if their resume never mentions Tableau. The recruiter can ask about that gap. The score does not predict job performance.

## Engineering highlights

- **[Resume parser and scoring](./ScoutLens-Pro/backend/engine.py)** — Direct text extraction avoids unnecessary OCR. Each resume can contain up to five scanned pages and each file can be up to 5 MB.
- **[FastAPI backend](./ScoutLens-Pro/backend/main.py)** — Recruiter accounts have separate jobs and candidate lists. The hosted version uses Supabase Auth and PostgreSQL with pgvector. Local development uses SQLite.
- **[React workspace](./ScoutLens-Pro/frontend/main.jsx)** — Recruiters can inspect evidence, edit outreach drafts and track interviews in one place.
- **[API workflow tests](./ScoutLens-Pro/tests/test_api.py)** and **[interface tests](./ScoutLens-Pro/frontend/workflow.test.jsx)** — Cover recruiter access boundaries, duplicate uploads, shortlisting and blind review.

## Run locally

Use Python 3.12 and Node.js 24. On Windows, open the `ScoutLens-Pro` folder, run `npm ci` and `npm run build` inside `frontend`, then double-click `start.bat` in the parent folder. From the repository root on macOS or Linux, run

```bash
cd ScoutLens-Pro
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
(cd frontend && npm ci && npm run build)
python launch.py
```

Open [localhost](http://127.0.0.1:8000) and create a local account. The first scan may download the English OCR language pack. Check extracted text for errors, especially on blurry or multi-column scans.

[Setup guide](./ScoutLens-Pro/README.md) · [Sample files](./ScoutLens-Pro/examples/) · [Live demo](https://scoutlens-pro-preview.onrender.com/)

Built by [Priyam De](https://github.com/priyamde2005-creator).
