# ScoutLens Pro (Catalyst 2.0) — AI-Powered Talent Scouting & Recruitment Platform

> Built by [Priyam De](https://github.com/priyamde2005-creator). ScoutLens Pro grew out of [Catalyst](https://github.com/priyamde2005-creator/catalyst-talent-agent), a project for the Deccan AI Hackathon.

ScoutLens Pro helps recruiters compare resumes against a job description, inspect the evidence behind each score and prepare for interviews. The original Catalyst demo used 20 fixed profiles. This version adds recruiter accounts, saved jobs, resume uploads, OCR and a three-round conversation simulator.

## Live Demo

**[Try Live Demo — no registration required](https://scoutlens-pro-preview.onrender.com/?demo=1)**

Explore 20 fictional Data Analyst candidates, compare a shortlist and practice interview questions. The demo uses precomputed scores and keeps your notes and selections in this tab. Exiting or refreshing clears them.

**Live App** · [Open ScoutLens Pro](https://scoutlens-pro-preview.onrender.com/)

**Backend API** · [Explore the FastAPI endpoints](https://scoutlens-pro-preview.onrender.com/docs)

**Sample Resumes** · [PDF, DOCX and CSV files](./ScoutLens-Pro/examples/)

**Original Catalyst Video** · [Watch the hackathon demo](https://www.youtube.com/watch?v=FZ7_DsGO0-w) · Shows the earlier version.

### Try the full recruiter workspace

1. Sign in or create a recruiter account. The hosted app may take a moment to wake up.
2. Choose **Data Analyst** to load 20 fictional profiles. Open **Meera Krishnan → Match** and inspect the resume excerpts.
3. Open **Conversation** to see three recruiter questions and three simulated replies. No messages are sent.
4. Bookmark two candidates and choose **Compare**. Switch between **Combined**, **Match only** and **Meaning only** to see what changes.

Use sample data for the demo. For real resume review, choose **Match only** and confirm interest directly with the candidate.

## What It Does

1. **Define a role.** Paste a job description or start from one of six templates. Review the detected skills or enter your own.
2. **Build a candidate pool.** Add or remove sample profiles, upload resumes or import a CSV. The parser reads selectable text first and uses English OCR for images and scanned PDF pages.
3. **Explain each match.** Compare skills, experience, education and role similarity. Open the supporting text to check whether a skill was used in context.
4. **Simulate an exchange.** Explore how a candidate might respond to the role, compensation, work arrangement and interview timing.
5. **Review a shortlist.** Search by meaning, compare profiles side by side, use blind review and export the current results as CSV.
6. **Prepare for interviews.** Use a 13-question interview workspace, request follow-ups, schedule a meeting and download a private PDF.

## Architecture

```mermaid
flowchart TB
    R["RECRUITER<br/>Enter a job description<br/>Upload resumes or try 20 sample profiles"]
    UI["FRONTEND · React + Vite<br/>Job dashboard · Resume upload · Candidate review"]
    R --> UI

    subgraph API["BACKEND · Python + FastAPI"]
        P["JOB AND RESUME PARSING<br/>Skill detection · Text extraction · Tesseract OCR"]
        A["QUALIFICATIONS<br/>Skills · 45%<br/>Experience · 15%<br/>Education · 10%"]
        B["SEMANTIC MATCH<br/>MiniLM embeddings<br/>Cosine similarity<br/>Role fit · 30%"]
        C["SIMULATED CONVERSATION<br/>3 questions · 3 replies<br/>Role interest · 40%<br/>Pay and location · 30%<br/>Availability and interview · 30%"]
        M["MATCH SCORE<br/>0–100"]
        I["SIMULATED INTEREST<br/>0–100"]
        K["FINAL RANKING<br/>0.6 × Match + 0.4 × Interest"]
        P --> A
        P --> B
        P --> C
        A --> M
        B --> M
        C --> I
        M -->|60%| K
        I -->|40%| K
    end

    UI -->|"POST /api/jobs/{jid}/review"| P
    K -->|Ranked profiles · JSON| O["RECRUITER DASHBOARD<br/>Match evidence · Skill gaps · Conversation<br/>Compare candidates and save a shortlist"]
    O --> W["INTERVIEW WORKSPACE<br/>13 questions · Follow-ups · Scheduling<br/>Saved answers and recruiter feedback"]
    W --> F["REPORTS<br/>Interview progress · Private PDFs · CSV export"]
    classDef box font-family:monospace,stroke-width:1px
    class R,UI,P,A,B,C,M,I,K,O,W,F box
```

The dashboard requests rankings through `POST /api/jobs/{jid}/review`. FastAPI checks job ownership and returns every profile in the pool. The top five below are an example of that response.

**What runs locally?** The bundled MiniLM model converts text into 384-dimensional vectors. The server compares vectors using cosine similarity. Core ranking and the six-message simulation work without a Groq key.

**What leaves the app?** An optional, recruiter-approved Groq review sends the job description and a partially redacted resume excerpt. Identifying details may remain. The alternative Groq conversation does not affect ranking. The separate email draft requires recruiter action. Sample profiles cannot receive email, and inbox replies do not automatically change scores.

## Interview workspace

Open **Reports → Interview reports**. Find a candidate, then select **Start** or **Review**. You can also open a candidate’s **Interview** tab and choose **Open interview**.

1. **Questions** shows the resume beside 13 prompts across projects, technical knowledge, problem solving, behaviour and skills to verify. Expand the answer guide to see what to listen for. Record the candidate’s answer and select **Suggest follow-up**. MiniLM retrieves a relevant prompt from a local question bank.
2. **Schedule** saves a 30-minute slot and an optional meeting link. Download an iCalendar file with a 15-minute reminder. Review invitations, rescheduling notices and cancellations before sending. Send a cancellation before removing a slot. Samples cannot receive mail.
3. **Feedback** lets the recruiter record five optional ratings, private notes and a decision. **Save and summarize answers** shows up to three excerpts selected for relevance to the job. The recruiter decides how to interpret them.
4. **Save & close** pauses the timer and stores the current question, answers and feedback. Reopen the same candidate to continue. **Mark complete** updates the Reports status. There is one saved session per candidate per job.

Filter reports by status, export CSV or download an individual PDF. PDFs include private notes and answers. Blind review hides interview records. Interview feedback never changes the 60/40 ranking.

## Scoring Logic

### Match Score (0–100)

| Factor | Weight | How it works |
| --- | ---: | --- |
| Skills | 45% | Required skills count twice as much as skills listed on a preferred line. |
| Role and background | 30% | MiniLM compares the resume with the job title and description. |
| Experience | 15% | Stated years are compared with the minimum requirement, up to full credit. |
| Education | 10% | The parser compares recognized degree levels when both are available. |

When a factor cannot be evaluated, its weight is redistributed across the available factors. Missing skill mentions are listed for review. A mention alone cannot establish proficiency.

### Interest Score (0–100, simulated)

| Round | Recruiter question | Weight within interest | Points in final score |
| --- | --- | ---: | ---: |
| 1 | How does this role fit your career plans? | 40% | 16 |
| 2 | What salary and work location would suit you? | 30% | 12 |
| 3 | When could you start, and would you be open to an interview? | 30% | 12 |

MiniLM and rules select and score scripted replies. The second round averages salary and work preferences. The third averages notice-period readiness and simulated interview willingness. Each demo profile has a fictional work preference. For uploaded resumes, the app leaves interview willingness unknown.

Unknown terms or availability receive a neutral 50. A simulated decline sets interest to zero and the remaining exchanges close the conversation. **A simulation cannot establish a real person's interest.**

### Combined Score (Final Ranking)

```text
Interest Score = 0.4 × Role interest + 0.3 × Pay and location + 0.3 × Availability and interview
Combined Score = 0.6 × Match Score + 0.4 × Interest Score
```

## Sample Input

Create a **New job** titled **Senior ML Engineer**. Leave the skills field blank for automatic detection, select **Include 20 sample resumes** and paste the following description.

```text
We are looking for a Senior ML Engineer with 4-7 years of experience.

Required: Python, PyTorch, NLP, Transformer models, FastAPI, AWS
Preferred: LLM experience, MLOps, vector databases

Responsibilities: Build NLP models, deploy to production, mentor juniors
Location: Bangalore (Hybrid)
Salary: 20-35 LPA
```

## Sample Output

These are the first five results from a local run of the review API using the 20 bundled profiles, automatic skill detection and **Combined** ranking.

| Rank | Candidate | Role | Match | Simulated interest | Combined |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | Ananya Ghosh | ML Engineer | 79 | 67.0 | **74.20** |
| 2 | Riya Chatterjee | NLP Engineer | 68 | 83.2 | **74.08** |
| 3 | Arjun Sharma | Senior Software Engineer | 62 | 83.2 | **70.48** |
| 4 | Divya Menon | Junior ML Engineer | 43 | 87.7 | **60.88** |
| 5 | Rohan Joshi | Backend Engineer | 46 | 72.4 | **56.56** |

**Why did Ananya rank first?** Her 11-point match advantage over Riya added 6.60 points to her final score. Riya’s higher simulated interest offset 6.48 points of that lead. The final margin was **0.12 points**.

### Inside Ananya’s simulated conversation

| Round | Recruiter | Simulated candidate | Score |
| --- | --- | --- | ---: |
| 1 | We’re hiring for the Senior ML Engineer role. Your resume mentions FastAPI, MLOps. How does this role fit your career plans? | My current role is ML Engineer. That sounds exciting. I’d love to learn how I could grow in this role. | 76 |
| 2 | We’re offering 20-35 LPA · Bangalore (Hybrid). What salary and work location would suit you? | I’m looking for 22 LPA. The range works for me. I prefer on-site work. Could we discuss other arrangements? | 62 |
| 3 | I’ll check what’s flexible first. When could you start, and would you be open to an interview? | My availability is 1 month notice. Let’s clarify the terms before booking a call. | 60 |

```text
Simulated interest = 0.4 × 76 + 0.3 × 62 + 0.3 × 60 = 67
Combined score     = 0.6 × 79 + 0.4 × 67 = 74.20
```

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite and CSS |
| Backend | Python, FastAPI and Uvicorn |
| Semantic matching | all-MiniLM-L6-v2, ONNX Runtime and NumPy |
| Resume extraction | PyMuPDF, Tesseract OCR and python-docx |
| Hosted accounts and storage | Supabase Auth, PostgreSQL and pgvector |
| Local storage | SQLite |
| Optional integrations | Groq for additional analysis and SMTP for approved email |
| Deployment | Render |
| Tests | Python unittest, FastAPI TestClient, Vitest and Testing Library |

## Local Setup

Install Python 3.12 and Node.js 24 with npm. Local accounts use SQLite. No cloud account or API key is required for the demo.

### 1. Clone the repository

```bash
git clone https://github.com/priyamde2005-creator/scoutlens-pro.git
cd scoutlens-pro/ScoutLens-Pro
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

Open [the local app](http://127.0.0.1:8000) and create a local account. The first scan may download the English OCR language pack. See the [setup guide](./ScoutLens-Pro/README.md) for upload limits, hosted configuration and optional integrations.

## Project Structure

| Path | Responsibility |
| --- | --- |
| [backend/main.py](./ScoutLens-Pro/backend/main.py) | Authentication, job management, scoring, conversation simulation and outreach |
| [backend/engine.py](./ScoutLens-Pro/backend/engine.py) | Document extraction, OCR, skills and embeddings |
| [backend/candidates.json](./ScoutLens-Pro/backend/candidates.json) | 20 synthetic candidate profiles |
| [backend/model](./ScoutLens-Pro/backend/model/) | Quantized MiniLM model, tokenizer and license |
| [backend/schema.sql](./ScoutLens-Pro/backend/schema.sql) | Database tables |
| [frontend](./ScoutLens-Pro/frontend/) | Recruiter workspace, job templates and API client |
| [examples](./ScoutLens-Pro/examples/) | Sample inputs |
| [tests](./ScoutLens-Pro/tests/) | API tests and UI test launcher |

## Tests

From `ScoutLens-Pro` with the virtual environment active, run the API tests and then the browser interface tests. The second command requires Bash and port 8197.

```bash
python -m unittest discover -v
bash tests/ui.sh
```

The [API tests](./ScoutLens-Pro/tests/test_api.py) check account isolation, duplicate uploads, scoring and ranking. The [workflow test](./ScoutLens-Pro/frontend/workflow.test.jsx) checks six messages, shortlisting, comparison and blind review.

## Team

Built by **[Priyam De](https://github.com/priyamde2005-creator)** · [Original Catalyst project](https://github.com/priyamde2005-creator/catalyst-talent-agent) · [Open ScoutLens Pro](https://scoutlens-pro-preview.onrender.com/)
