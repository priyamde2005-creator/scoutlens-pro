# Catalyst — Setup Guide

**Version 2.0**

[Project overview and architecture](../README.md) · [Live app](https://catalyst-sabu.onrender.com/) · [Sample resumes](./examples/)

## Local Setup

Install Python 3.12 and Node.js 24 with npm. Local accounts use SQLite. No cloud account or API key is required for the demo.

### 1. Clone the repository

```bash
git clone https://github.com/priyamde2005-creator/catalyst.git
cd catalyst/ScoutLens-Pro
```

### 2. Build the frontend

```bash
cd frontend
npm ci
npm run build
cd ..
```

### 3. Start the app

**Windows** — Double-click `start.bat` inside `ScoutLens-Pro`. The launcher creates a virtual environment and installs Python dependencies on first use.

**macOS or Linux**

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python launch.py
```

Open [the local app](http://127.0.0.1:8000) and create a local account. The first scan may download the English OCR language pack. Use an email address and a password of at least 10 characters. Local accounts are separate from hosted accounts. Stop the server with Ctrl+C. Jobs and profiles persist in `backend/scoutlens.db` by default.

## Demo walkthrough

- **New job** lets you choose one of six templates, edit the text or enter your own description. Add comma-separated skills or leave the field blank for dictionary detection. Uncheck the sample option for an empty pool.
- **Upload resumes** accepts PDF, JPG, PNG, DOCX, TXT and CSV. Try all three files in examples together on an empty job. CSV headers are name, skills or resume, and optionally role and email. Use at most 100 profiles per job, 5 MB per file, 25 PDF pages and 60,000 characters per profile. English OCR runs automatically on images and low-text scanned PDF pages, up to five scanned pages per resume. Use clear, upright scans under 20 megapixels and check extracted text before reviewing matches. PyMuPDF runs Tesseract on the server. Set TESSDATA_PREFIX to a directory with eng.traineddata for offline use. Otherwise the first scan downloads a checksum-verified English language pack from tesseract-ocr/tessdata_fast. No resume is sent to the language pack host. Repeated normalized text is skipped. Samples use a separate demo flag. **Remove from job** deletes the entry, notes and scheduled meeting.
- **Ask Catalyst** can answer “Top 3 with Python and SQL”, “Upcoming interviews” or “How many are shortlisted?”. It recognizes a limited set of English filters and ranks with local embeddings. The main search reranks the full pool. Click Clear to return to job ranking.
- Click the bookmark icon and choose **Compare**. Blind review replaces names with IDs and hides notes, raw text, contact fields and outreach. It is a viewing mode. The original data remains stored.
- Use **Interview** to review three questions, schedule a 30-minute slot in local time and save notes. Download the calendar file to import the meeting manually. It does not check conflicts or send invitations. Use **Conversation** to review or save an editable draft. SMTP sending requires confirmation and a matching resume address. Without SMTP, approval opens the default mail client. No email is sent on your behalf during setup.
- **Reports** shows pipeline counts, saved profiles in the first five, ranking latency, and Groq usage. Export CSV applies to the current view.

## Scoring and simulation

Open **Match** to inspect the evidence and **Conversation** to review three questions and three fictional replies. Each round covers one topic. No email is sent by the simulation. The email draft is separate and replies are handled in your inbox.

- **Match** combines skills (45%), semantic alignment (30%), experience (15%) and education (10%). Weights are redistributed when a factor cannot be evaluated.
- **Simulated interest** combines role interest (40%), compensation and location (30%), and availability and interview willingness (30%).
- **Combined** uses 60% Match and 40% simulated interest. Use **Match only** for real resume review. Confirm preferences and availability directly.

See the [worked example](../README.md#sample-output) for the full calculation. The bundled ONNX model handles matching and the scripted simulation. Optional Groq analysis sends a job description and partially redacted resume text after approval. It returns a summary, skills, three interview questions and an alternative six-message draft. Identifying details may remain. This draft is unscored.

## Hosted setup

The live version runs on Render with Supabase Auth and PostgreSQL. To host a separate copy, start with a dedicated database. Local records do not transfer automatically.

1. Enable pgvector and configure Supabase Auth. Set the Site URL and allowed redirects to the deployed frontend, including the sign-in return URL. Configure the Google provider if you want Google sign-in.
2. Set `DATABASE_URL`, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` on the server. Use a PostgreSQL connection with TLS and a role that can create and own the application tables. Keep database credentials out of frontend code and Git. The API checks access tokens and job ownership.
3. For a single Render service use `ScoutLens-Pro` as the root directory. Build both the frontend and the Python environment. FastAPI serves the compiled files from `frontend/dist`.

```bash
python -m pip install -r requirements.txt && (cd frontend && npm ci && npm run build)
```

Start the service with the following command and use `/api/config` for the health check.

```bash
python -m uvicorn backend.main:app --host 0.0.0.0 --port "$PORT"
```

If you deploy the frontend separately, set `VITE_API_URL` to the API origin before building the frontend and `FRONTEND_ORIGIN` to the frontend origin on the API server. Omit trailing slashes.

### Optional services

- Groq uses `GROQ_API_KEY` and optionally `GROQ_MODEL`. The default model is `llama-3.3-70b-versatile`.
- Approved recruiter email uses `SMTP_HOST`, `SMTP_PORT` (default 587), `SMTP_USER`, `SMTP_PASSWORD` and `SMTP_FROM`. Supabase authentication emails are configured separately.

Use synthetic data for testing. Before processing real resumes, review access controls, retention, consent, provider settings and upload limits.

## Development and checks

Run python -m unittest tests.test_api from the ScoutLens-Pro directory. The test uses a separate temporary SQLite database, a real local MiniLM model and mocked Groq responses. For frontend work run npm ci in frontend, then npm run build. Run bash tests/ui.sh from ScoutLens-Pro in a Bash environment with the virtual environment active and port 8197 free. This UI check uses jsdom with a temporary FastAPI service. It does not test hosted providers.

The candidate examples derive from the supplied Catalyst project. See backend/model/NOTICE for model provenance. Review dependency licenses including PyMuPDF before redistribution.


### Hosted frontend

The [Catalyst site](https://catalyst-sabu.onrender.com/) builds from `ScoutLens-Pro/frontend` with `npm install && npm run build` and publishes `dist`. Set `VITE_API_URL` to `https://scoutlens-pro-preview.onrender.com` for this deployment. The API also serves the original website address. Both frontends use the same Supabase project. When changing domains, update the backend CORS allowlist and Supabase redirect URLs before sharing the new link.
