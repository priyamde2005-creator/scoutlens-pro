# ScoutLens Pro

ScoutLens Pro helps recruiters compare resumes with a job description, check the evidence behind each match and organize interviews.

[Explore the source code](ScoutLens-Pro/) · [Full setup guide](ScoutLens-Pro/README.md) · [Sample resumes](ScoutLens-Pro/examples/)

## Try the demo

1. Select **Code → Download ZIP**, extract the archive and open the **ScoutLens-Pro** folder containing **start.bat**.
2. On Windows, install Python 3.12 and double-click **start.bat**. Keep the terminal open while using the app.
3. Open [the local dashboard](http://127.0.0.1:8000), create a recruiter account and choose **Data Analyst** to load 20 fictional candidates.
4. Open a candidate to review matched skills, missing keywords and resume excerpts. Select **Conversation** to see a three-message simulation. No messages are sent automatically.

## Features

- Manage multiple jobs and import PDF, DOCX, TXT or CSV files.
- Compare shortlisted candidates side by side or hide identifying details during review.
- Track applications from screening to offer, save private notes and export interviews to a calendar.
- Review pipeline counts, response times and optional Groq usage.

## How matching works

The default score combines 65% skill coverage with 35% MiniLM semantic similarity. Recruiters can also rank by similarity alone. The score helps organize a manual review. It does not predict hiring success or candidate interest.

## Technology

| Layer | Tools |
| --- | --- |
| Interface | React, Tailwind CSS, Vite |
| Backend | Python, FastAPI |
| Resume processing | PyMuPDF, python-docx |
| Semantic search | MiniLM, ONNX Runtime |
| Local storage | SQLite |
| Optional integrations | Supabase Auth, PostgreSQL, pgvector, Groq, SMTP |

The local demo runs without an API key. Keep real resumes, databases and credentials out of GitHub.
