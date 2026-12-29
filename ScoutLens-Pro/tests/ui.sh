#!/bin/bash
set -eu
tmp=$(mktemp -d)
SQLITE_PATH="$tmp/test.db" DATABASE_URL='' SUPABASE_URL='' GROQ_API_KEY='' SMTP_HOST='' RENDER='' python -m uvicorn backend.main:app --port 8197 >"$tmp/server.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; rm -rf "$tmp"' EXIT
for i in {1..40};do curl -sf http://127.0.0.1:8197/api/config >/dev/null && break; sleep 0.5; done
kill -0 "$pid"
cd frontend
npm test
