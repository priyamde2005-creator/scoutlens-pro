# ScoutLens Pro (Catalyst 2.0) — AI-Powered Talent Scouting & Recruitment Platform

> An enhanced version of [Catalyst](https://github.com/priyamde2005-creator/catalyst-talent-agent), originally developed for the Deccan AI Hackathon.
>
> Built by [Priyam De](https://github.com/priyamde2005-creator) with React, FastAPI, PostgreSQL and MiniLM

## Live Demo

**Live App**  [https://scoutlens-pro-preview.onrender.com/](https://scoutlens-pro-preview.onrender.com/)

**Backend API**  [https://scoutlens-pro-preview.onrender.com/docs](https://scoutlens-pro-preview.onrender.com/docs)

**Sample Resumes**  [Browse the PDF, DOCX and CSV examples](./ScoutLens-Pro/examples/)

## What It Does

ScoutLens Pro helps recruiters compare resumes with a job description and see the evidence behind each match.

- **Read resumes** from PDFs, DOCX, TXT, CSV and image files. Tesseract OCR extracts text from English scans.
- **Rank candidates** using a 60/40 combination of job fit and simulated interest. Check the resume excerpts behind each match.
- **Compare shortlisted candidates** side by side, prepare interview questions and export interview dates to a calendar.

## Try the demo in two minutes

1. Sign in with Google or create an account with a verified email. The free server may take a minute to wake up.
2. Choose **Data Analyst** to load 20 fictional candidates. No resume upload is needed.
3. Open **Meera Krishnan → Match**. Look for SQL, Excel and Python under **Resume evidence**. Check whether Tableau appears under **Skills to verify**.
4. Bookmark two candidates and select **Compare**. Switch to **Meaning only** to see how the ranking changes when you remove the skill checklist.

Use sample data for the demo. **Conversation** shows three simulated rounds with six messages. It does not contact the sample candidates.

## How the ranking works

| Stage | Implementation |
| --- | --- |
| Read the resume | PyMuPDF extracts selectable text. Tesseract reads English scans, including JPG, PNG and scanned pages within a PDF. DOCX, TXT and CSV are also supported. |
| Find evidence | A skill dictionary and aliases identify direct mentions. The interface shows excerpts so the recruiter can check context. |
| Compare meaning | MiniLM converts the job and resume text into 384-dimensional vectors. Cosine similarity measures how closely they relate. |
| Support review | Blind review hides identifying fields. Recruiters can compare profiles, save interview notes, download a calendar event and export a report. |

## Scoring Logic

### Match Score (0–100)

| Factor | Weight | What ScoutLens compares |
| --- | ---: | --- |
| Skills | 45% | Required skills count twice as much as skills on a Preferred line. |
| Role and background | 30% | MiniLM compares resume text with the job title and description using cosine similarity. |
| Experience | 15% | Stated years against the minimum in the job description, capped at full credit. |
| Education | 10% | Recognized degree level against the requested qualification. |

If a requirement or corresponding experience or degree is missing, the app omits that factor and redistributes its weight. A missing skill mention is a prompt to check the resume. The model does not verify credentials.

### Interest Score (0–100, simulated)

Open **Conversation** to review six messages in three rounds. The local simulation uses MiniLM and scripted replies. It sends nothing to the candidate.

| Round | Weight | What the simulation uses |
| --- | ---: | --- |
| Role interest | 40% | Semantic alignment selects a fictional reply. MiniLM compares it with positive and negative examples. |
| Pay and location | 30% | The average of salary compatibility and work preferences. The 20 demo profiles have fictional work preferences. An uploaded resume’s current address does not establish willingness to relocate. |
| Availability and interview | 30% | The average of notice-period readiness and simulated willingness to interview. For uploaded resumes, interview willingness stays unknown. |

Unknown details receive 50 points. A decline sets interest to zero and the remaining exchanges close the conversation. For example, round scores of 90, 85 and 80 give **85.5/100**.

The separate email draft contains three questions for a real candidate. Review it before sending. Replies go to your inbox and do not update the simulation. Sample profiles cannot receive email. The optional Groq draft is unscored.

### Combined Score (final ranking)

```text
Combined Score = 0.6 × Match Score + 0.4 × Interest Score
```

A match of 85 and simulated interest of 70 give **79/100**. The simulation sends no messages and cannot tell you how a real candidate feels. Use **Match only** for resume review or **Meaning only** for semantic search. Confirm interest directly with the candidate.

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
