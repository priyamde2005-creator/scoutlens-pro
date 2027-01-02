CREATE TABLE IF NOT EXISTS recruiters(email text PRIMARY KEY, password_hash text NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token text PRIMARY KEY,owner text NOT NULL,expires bigint NOT NULL);
CREATE TABLE IF NOT EXISTS jobs(id text PRIMARY KEY,owner text NOT NULL,title text NOT NULL,jd text NOT NULL,skills text NOT NULL,created bigint NOT NULL);
CREATE INDEX IF NOT EXISTS jobowners ON jobs(owner);
CREATE TABLE IF NOT EXISTS candidates(id text PRIMARY KEY, job text NOT NULL REFERENCES jobs(id) ON DELETE CASCADE, name text NOT NULL, resume text NOT NULL, fingerprint text NOT NULL, embedding vector(384) NOT NULL, demo integer NOT NULL, stage text NOT NULL, saved integer NOT NULL, meeting text NOT NULL, notes text NOT NULL, UNIQUE(job,fingerprint));
CREATE TABLE IF NOT EXISTS usage_log(owner text NOT NULL, job text NOT NULL REFERENCES jobs(id) ON DELETE CASCADE, prompt integer, completion integer, elapsed integer);
