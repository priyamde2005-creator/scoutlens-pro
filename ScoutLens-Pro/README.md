# ScoutLens Pro

This standalone recruiter workspace runs on your own computer. The two earlier sites remain separate. There is no ChatGPT sign-in.

## Start on Windows

1. Install 64-bit Python 3.12 with the Python launcher. Extract the whole ZIP to a writable folder.
2. Double-click **start.bat**. The first launch installs Python packages over the internet. The frontend and MiniLM model are included. Leave the terminal open.
3. Go to http://127.0.0.1:8000 if your browser does not open automatically. Choose **New to ScoutLens? Create an account**. Use an email address and a new password of at least 10 characters. Local accounts do not require email verification.
4. Select **Data Analyst** to populate a job with 20 synthetic candidates. Open a name, then **Conversation**. You will see a recruiter message, a simulated reply and a follow-up. They are drafts. No candidate is contacted.
5. Press Ctrl+C in the terminal to stop the server. Run the launcher again and sign in with the same account. Your jobs and profiles stay in backend/scoutlens.db. Local mode has no password reset email.

## Other systems

Use Python 3.12. From the extracted folder run the following commands.

    python3.12 -m venv .venv
    source .venv/bin/activate
    python -m pip install -r requirements.txt
    python launch.py

## Demo walkthrough

- **New job** lets you choose one of six templates, edit the text or enter your own description. Add comma-separated skills or leave the field blank for dictionary detection. Uncheck the sample option for an empty pool.
- **Upload resumes** accepts text-based PDF, DOCX, TXT and CSV. Try all three files in examples together on an empty job. CSV headers are name, skills or resume, and optionally role and email. Use at most 100 profiles per job, 5 MB per file, 25 PDF pages and 60,000 characters per profile. Run OCR separately on scans. Repeated normalized text is skipped. Samples use a separate demo flag. **Remove from job** deletes the entry, notes and scheduled meeting.
- **Ask ScoutLens** can answer “Top 3 with Python and SQL”, “Upcoming interviews” or “How many are shortlisted?”. It recognizes a limited set of English filters and ranks with local embeddings. The main search reranks the full pool. Click Clear to return to job ranking.
- Click the bookmark icon and choose **Compare**. Blind review replaces names with IDs and hides notes, raw text, contact fields and outreach. It is a viewing mode. The original data remains stored.
- Use **Interview** to review three questions, schedule a 30-minute slot in local time and save notes. Download the calendar file to import the meeting manually. It does not check conflicts or send invitations. Use **Conversation** to review or save an editable draft. SMTP sending requires confirmation and a matching resume address. Without SMTP, approval opens the default mail client. No email is sent on your behalf during setup.
- **Reports** shows pipeline counts, saved profiles in the first five, ranking latency, and Groq usage. Export CSV applies to the current view.

## How matching works

PyMuPDF and python-docx extract text. MiniLM produces 384-dimensional vectors locally from up to 16 chunks of 135 words, with a maximum of 256 tokens per chunk. The score uses 65% exact skill coverage and 35% cosine similarity, clipped to 0–100. You can choose meaning only. When no skills are identified the score uses similarity alone. The weights are a design choice. Evidence quotes come from the parsed text with basic redaction. Mentions may be negative or out of context. The model does not verify experience, credentials or interest. Review the full document before making decisions.

Groq is optional. When configured, open **Match** and approve a review. The app sends the job description and a limited excerpt with basic contact redaction to Groq. Identifying details may remain. It requests a summary, skill list, three questions and three fictional messages. Invalid responses leave local results available. The generated review is transient. Simulated interest never affects a score.

## Optional hosted setup

No service was deployed. No credentials are bundled. Local records do not transfer automatically to cloud storage.

1. Create a separate Supabase project with email/password sign-in. Enable the vector extension. Use the PostgreSQL connection URL with TLS, a server-only database role that owns the app tables, the Supabase project URL and the publishable browser key. Use a dedicated database. The API creates its tables, enables row-level security and accesses them through the database owner. Never put a database password or service-role key in the frontend.
2. For local configuration copy .env.example to .env and set DATABASE_URL, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. PostgreSQL uses pgvector cosine distance. Supabase access tokens are checked by the backend. Set the sign-in confirmation redirect to your frontend origin in Supabase. Use the local account option only on a trusted loopback server.
3. For Render use render.yaml from a new repository, configure the above values and set FRONTEND_ORIGIN to your exact Vercel HTTPS origin without a trailing slash. The Render build needs Python 3.12 and enough RAM for ONNX inference. Render startup rejects missing cloud auth or database configuration.
4. For Vercel choose frontend as the root and set VITE_API_URL to the HTTPS Render origin without a trailing slash. Build with npm ci and npm run build. Node 24 was used for testing. The backend can also serve the included frontend bundle from the same origin.
5. Optional server variables include GROQ_API_KEY, GROQ_MODEL and current per-million token rates in USD, plus SMTP_HOST, SMTP_PORT for STARTTLS, SMTP_USER, SMTP_PASSWORD and SMTP_FROM. Configure them privately. The default mail port is 587. Leave SMTP disabled for demos.
6. Before public use, restrict recruiter signup, configure rate limits and upload limits at the host, set a data retention policy, review model consent and test email delivery in a sandbox. This project is a prototype. Avoid real candidate data until you have permission and suitable safeguards.

## Development and checks

Run python -m unittest tests.test_api from the project root. The test uses a separate temporary SQLite database, a real local MiniLM model and mocked Groq responses. For frontend work run npm ci in frontend, then npm run build. Run bash tests/ui.sh from the root in a Bash environment with the virtual environment active and port 8197 free. This UI check uses jsdom with a temporary FastAPI service. It does not test hosted providers.

The candidate examples derive from the supplied Catalyst project. See backend/model/NOTICE for model provenance. Review dependency licenses including PyMuPDF before redistribution.
