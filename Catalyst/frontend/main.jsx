import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  BriefcaseBusiness,
  Users,
  Bookmark,
  CalendarDays,
  ChartNoAxesColumn,
  Sun,
  Moon,
  LogOut,
  Plus,
  Search,
  Download,
  Upload,
  X,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  ArrowUpRight,
  BookOpen,
  Columns2,
  Trash2,
  ChevronDown,
  ArrowLeft,
} from "lucide-react";
import {
  currentRecruiter,
  observeAccount,
  googleLogin,
  authSettings,
  requestReset,
  changePassword,
  api,
  init,
  login,
  logout,
  download,
  csv,
  calendar,
} from "./api";
import { demoProfiles, jobs as samples, job as template } from "./jobs";
import "./style.css";

const stages = [
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Hired",
  "Closed",
];
const date = (s) =>
  s
    ? new Date(s).toLocaleString([], {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Unscheduled";
const local = (s) =>
  s
    ? new Date(Date.parse(s) - new Date(s).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : "";
const brand = (
  <div className="brand">
    <svg
      viewBox="0 0 32 32"
      width="30"
      height="30"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <circle cx="14" cy="14" r="10" />
      <path d="m21 21 7 7M9 15l4 3 6-8" />
    </svg>
    <span style={{ lineHeight: 1.1 }}>
      Catalyst
      <span style={{ display: "block", marginTop: 3, fontSize: "clamp(11px,0.36em,15px)", fontWeight: 600, letterSpacing: "0.12em", opacity: 0.85 }}>2.0</span>
    </span>
  </div>
);
function ThemeSwitch({ light, theme }) {
  return (
    <button type="button" className="sl-theme" onClick={theme}>
      {light ? <Moon /> : <Sun />}
      {light ? "Dark mode" : "Light mode"}
    </button>
  );
}
function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 18"
      style={{ width: 18, height: 18 }}
    >
      <path
        fill="#4285F4"
        d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.909c1.702-1.567 2.683-3.875 2.683-6.614z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.181l-2.909-2.258c-.806.54-1.837.859-3.047.859-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A9 9 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.709A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.709V4.959H.957A9 9 0 0 0 0 9c0 1.452.348 2.827.957 4.041z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.346l2.582-2.581C13.463.892 11.426 0 9 0A9 9 0 0 0 .957 4.959l3.007 2.332C4.672 5.164 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}
function PasswordField({ name, label, creating }) {
  const [visible, reveal] = useState(false);
  return (
    <div className="sl-password">
      <label htmlFor={"sl-" + name}>{label}</label>
      <div>
        <input
          id={"sl-" + name}
          name={name}
          type={visible ? "text" : "password"}
          required
          minLength={creating ? 10 : 1}
          maxLength={160}
          placeholder={
            creating ? "At least 10 characters" : "Enter your password"
          }
          autoComplete={creating ? "new-password" : "current-password"}
        />
        <button
          type="button"
          aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
          onClick={() => reveal(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </div>
    </div>
  );
}
function Privacy({ close }) {
  return (
    <Modal title="Privacy policy" close={close}>
      <h3>Guest demo</h3>
      <p>
        All 20 profiles are fictional. Your demo shortlist, search and practice
        notes stay in this tab’s memory and disappear when you exit or reload.
        Theme preference is stored separately on this device.
      </p>
      <h3>Recruiter workspace</h3>
      <p>
        Hosted sign-in uses Supabase Auth. Catalyst stores jobs, extracted
        resume text, embeddings, interview responses and feedback in the project
        database. Only upload information you have permission to process.
      </p>
      <p>
        Resume extraction and matching run on the app server. If you approve a
        Groq review, the job description and a partially redacted resume excerpt
        go to Groq. Identifying details can remain. Sending an invitation shares
        its contents with the configured mail provider and recipient.
      </p>
      <h3>Your controls</h3>
      <p>
        Remove a candidate or delete a job to remove its saved interview
        records. Downloaded reports and sent emails remain outside the app.
        Contact the project owner through the developer profile for privacy
        questions. Please keep personal information out of public GitHub issues.
      </p>
    </Modal>
  );
}
const initials10 = (name) =>
  name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2);
function Welcome({ start }) {
  return (
    <section className="welcome">
      {brand}
      <div>
        <small>AI-powered talent scouting platform</small>
        <h2>
          From a stack of resumes to a <em>shortlist.</em>
        </h2>
        <p>
          See which skills match the role, compare candidates and plan
          interviews in one place.
        </p>
        <div className="sl-features">
          {["Resume OCR", "AI matching", "Interviews", "Reports"].map((s) => (
            <span key={s}>
              <Check />
              {s}
            </span>
          ))}
        </div>
      </div>
      <div className="sl-preview">
        <div className="line">
          <b>Data Analyst</b>
          <small>Sample matches</small>
        </div>
        {demoProfiles.slice(0, 3).map((p, i) => (
          <button
            type="button"
            key={p.name}
            className="sl-row"
            aria-label={"Preview " + p.name}
            disabled={!start}
            onClick={() => start(p.name)}
          >
            <strong>{initials10(p.name)}</strong>
            <span>
              {p.name}
              <span>{p.yes.slice(0, 3).join(" · ") || p.role}</span>
            </span>
            <span className="sl-score">
              {p.match}%<span>Match</span>
            </span>
            <span className="sl-stage">
              {["Interview", "Shortlisted", "In review"][i]}
            </span>
            <ChevronRight />
          </button>
        ))}
      </div>
    </section>
  );
}
function GuestDemo({ selected, exit, theme, light }) {
  const [active, pick] = useState(selected || demoProfiles[0].name),
    [saved, setSaved] = useState([]),
    [only, filter] = useState(false),
    [search, query] = useState(""),
    [sort, order] = useState("match"),
    [view, tab] = useState("Match"),
    [notes, save] = useState({}),
    [compare, show] = useState(false);
  const rows = demoProfiles
    .filter(
      (p) =>
        (!only || saved.includes(p.name)) &&
        [p.name, p.role, p.resume]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => b[sort] - a[sort]);
  const person = rows.find((p) => p.name === active) || rows[0];
  const shortlist = demoProfiles.filter((p) => saved.includes(p.name));
  const reset = () => {
    pick(demoProfiles[0].name);
    setSaved([]);
    filter(false);
    query("");
    order("match");
    tab("Match");
    save({});
    show(false);
  };
  return (
    <div className="sl-demo">
      <header className="line">
        {brand}
        <div className="buttons">
          <ThemeSwitch {...{ light, theme }} />
          <button onClick={exit}>Exit demo</button>
        </div>
      </header>
      <div className="line">
        <h1>Data Analyst</h1>
        <button className="bare" onClick={reset}>
          Reset demo
        </button>
      </div>
      <p>
        20 fictional candidates · Precomputed sample scores · Changes clear on
        exit or refresh.
      </p>
      <details>
        <summary>View job description</summary>
        <pre>{template(samples[3])}</pre>
      </details>
      <div className="sl-demo-grid">
        <section>
          <div className="line">
            <h2>Candidates ({rows.length})</h2>
            <button disabled={saved.length < 2} onClick={() => show(true)}>
              Compare ({saved.length})
            </button>
          </div>
          <input
            type="search"
            aria-label="Search demo candidates"
            placeholder="Search by name or skill"
            value={search}
            onChange={(e) => query(e.target.value)}
          />
          <div className="line">
            <button aria-pressed={only} onClick={() => filter(!only)}>
              <Bookmark />
              {only ? "Show all" : "Shortlist"} ({saved.length})
            </button>
            <select
              aria-label="Rank demo candidates"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option value="match">Match score</option>
              <option value="combined">Combined · 60/40</option>
            </select>
          </div>
          <div className="sl-demo-list">
            {rows.map((p) => (
              <button
                className="line"
                key={p.name}
                aria-pressed={p === person}
                onClick={() => pick(p.name)}
              >
                <span>
                  {p.name}
                  <span>{p.role}</span>
                </span>
                <b>{p[sort]}%</b>
              </button>
            ))}
            {!rows.length && (
              <p>
                No matches. Try another skill or clear the shortlist filter.
              </p>
            )}
          </div>
        </section>
        {person && (
          <section>
            <div className="line">
              <div>
                <small>Sample profile</small>
                <h2>{person.name}</h2>
              </div>
              <button
                className="primary"
                onClick={() =>
                  setSaved(
                    saved.includes(person.name)
                      ? saved.filter((n) => n !== person.name)
                      : [...saved, person.name],
                  )
                }
              >
                <Bookmark />
                {saved.includes(person.name)
                  ? "Remove from shortlist"
                  : "Add to shortlist"}
              </button>
            </div>
            <p>{person.role}</p>
            <div className="sl-stats">
              {[
                ["Match", person.match],
                ["Sim. interest", person.interest],
                ["Combined", person.combined],
              ].map(([k, v]) => (
                <div key={k}>
                  <small>{k}</small>
                  <h2>{v}</h2>
                </div>
              ))}
            </div>
            <div className="buttons">
              {["Match", "Conversation", "Interview", "Resume"].map((s) => (
                <button
                  key={s}
                  aria-pressed={view === s}
                  onClick={() => tab(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            {view === "Match" && (
              <>
                <h3>Matched skills</h3>
                {person.yes.length ? (
                  <Tags items={person.yes} />
                ) : (
                  <p>No direct mentions found.</p>
                )}
                <h3>Skills to verify</h3>
                <p>
                  {person.no.join(", ") ||
                    "All listed skills appear in the resume."}
                </p>
                <h3>Score breakdown</h3>
                {Object.entries(person.match_parts).map(([k, v]) => (
                  <div className="line item" key={k}>
                    {k}
                    <b>{v ?? "Omitted"}</b>
                  </div>
                ))}
                <p>
                  Combined uses 60% match and 40% simulated interest. These
                  fictional replies cannot establish real interest.
                </p>
              </>
            )}
            {view === "Conversation" && (
              <>
                <p>Three fictional rounds. No emails are sent.</p>
                {person.messages.map((m, i) => (
                  <div key={i} className={i % 2 ? "bubble reply" : "bubble"}>
                    <small>
                      {i % 2 ? "Candidate · simulated" : "Recruiter"}
                    </small>
                    <div>{m}</div>
                  </div>
                ))}
              </>
            )}
            {view === "Interview" && (
              <>
                <h3>Practice interview</h3>
                <p>Three sample questions from the full 13-question guide.</p>
                {person.questions.map((q, i) => (
                  <p key={q}>
                    {i + 1}. {q}
                  </p>
                ))}
                <label>
                  Practice notes
                  <textarea
                    placeholder="Try a fictional answer…"
                    rows="4"
                    maxLength={3000}
                    value={notes[person.name] || ""}
                    onChange={(e) =>
                      save({ ...notes, [person.name]: e.target.value })
                    }
                  />
                </label>
              </>
            )}
            {view === "Resume" && <pre>{person.resume}</pre>}
          </section>
        )}
      </div>
      {compare && (
        <Modal wide title="Compare demo shortlist" close={() => show(false)}>
          <div style={{ overflow: "auto" }}>
            <table>
              <thead>
                <tr>
                  {[
                    "Candidate",
                    "Match",
                    "Sim. interest",
                    "Combined",
                    "Skills to verify",
                  ].map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shortlist.map((p) => (
                  <tr key={p.name}>
                    <td>{p.name}</td>
                    <td>{p.match}</td>
                    <td>{p.interest}</td>
                    <td>{p.combined}</td>
                    <td>{p.no.join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Auth({ ready, config, light, theme, start }) {
  const [privacy, policy] = useState(false);
  const [settings, settingsSet] = useState(null);
  useEffect(() => {
    if (config.supabase)
      authSettings(config)
        .then(settingsSet)
        .catch(() => {});
  }, [config]);
  const [mode, setMode] = useState(config.recovery ? "reset" : "login");
  const [email, setEmail] = useState("");
  const [err, error] = useState(
    config.expiredLink
      ? "This link is invalid or expired. Request a new link."
      : "",
  );
  const [busy, work] = useState(false);
  const [notice, notify] = useState("");
  const signup = mode === "signup",
    forgot = mode === "forgot",
    reset = mode === "reset";
  const title = {
    login: "Welcome back",
    signup: "Create your account",
    forgot: "Forgot password?",
    reset: "Choose a new password",
  };
  const description = {
    login: "Sign in to your recruitment workspace.",
    signup:
      settings?.mailer_autoconfirm === false
        ? "Check your inbox to confirm your email after signing up."
        : "Create your own workspace. Use the same email every time to find your jobs.",
    forgot:
      settings?.mailer_autoconfirm === false
        ? "Enter your work email to request a password reset."
        : "Reset emails are currently limited to project team members. Other recruiters can contact the site owner.",
    reset: "Choose a password with at least 10 characters.",
  };
  function switchTo(next) {
    setMode(next);
    error("");
    notify("");
  }
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const password = f.get("password");
    work(true);
    error("");
    notify("");
    try {
      if (forgot) {
        await requestReset(email.trim());
        notify(
          "If your account is eligible, check your inbox for a reset link.",
        );
      } else if (reset) {
        if (password !== f.get("confirm"))
          throw new Error("Passwords do not match.");
        await changePassword(password);
        config.recovery = false;
        ready(true);
      } else {
        await login(email.trim(), password, signup);
        ready(true);
      }
    } catch (x) {
      error(
        forgot && /not authorized/i.test(x.message)
          ? "Reset emails are limited to project team members."
          : x.message,
      );
    } finally {
      work(false);
    }
  }
  return (
    <div className="sl-home">
      <Welcome start={reset ? null : start} />
      <div className="auth">
        <ThemeSwitch light={light} theme={theme} />
        <div>
          <form key={mode} onSubmit={submit}>
            <h1>{title[mode]}</h1>
            <p>{description[mode]}</p>
            {(signup || mode === "login") && settings?.external?.google && (
              <button
                type="button"
                className="w-full google"
                disabled={busy}
                onClick={() => googleLogin().catch((e) => error(e.message))}
              >
                <GoogleMark />
                Continue with Google
              </button>
            )}
            {!reset && (
              <label>
                Work email
                <input
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            )}
            {!forgot && (
              <PasswordField
                name="password"
                label={reset ? "New password" : "Password"}
                creating={signup || reset}
              />
            )}
            {reset && (
              <PasswordField name="confirm" label="Confirm password" creating />
            )}
            {err && <p role="alert">{err}</p>}
            {notice && <p role="status">{notice}</p>}
            <button className="primary w-full" disabled={busy}>
              {busy
                ? "Please wait…"
                : signup
                  ? "Create account"
                  : forgot
                    ? "Send reset link"
                    : reset
                      ? "Save password"
                      : "Sign in"}{" "}
              <ArrowUpRight />
            </button>
          </form>
          <div className="sl-links">
            {!reset && (
              <button
                disabled={busy}
                onClick={() => switchTo(mode === "login" ? "signup" : "login")}
              >
                {mode === "login"
                  ? "New to Catalyst? Create an account"
                  : "Back to sign in"}
              </button>
            )}
            {mode === "login" && config.supabase && (
              <button disabled={busy} onClick={() => switchTo("forgot")}>
                Forgot password?
              </button>
            )}
          </div>
          {mode === "login" && (
            <>
              <button
                className="sl-try"
                disabled={busy}
                onClick={() => start("")}
              >
                Try Live Demo <ArrowUpRight />
              </button>
              <p className="sl-hint">
                20 sample candidates · No registration required
              </p>
            </>
          )}
          <footer className="sl-footer">
            <span>
              Built by{" "}
              <a
                href="https://github.com/priyamde2005-creator?tab=repositories"
                target="_blank"
                rel="noreferrer"
              >
                Priyam De
              </a>
            </span>
            <a
              href="https://github.com/priyamde2005-creator/catalyst"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <button onClick={() => policy(true)}>Privacy policy</button>
          </footer>
          {privacy && <Privacy close={() => policy(false)} />}
        </div>
      </div>
    </div>
  );
}
function Shell() {
  const [config, set] = useState(null),
    [ready, sign] = useState(false),
    [err, error] = useState("");
  const [light, toggle] = useState(() => localStorage.theme === "light");
  const [guest, openGuest] = useState(() =>
    new URLSearchParams(location.search).get("demo") === "1" && !location.hash
      ? ""
      : null,
  );
  function theme() {
    localStorage.theme = light ? "dark" : "light";
    toggle(!light);
  }
  function exitDemo() {
    if (!config) location.replace(location.pathname);
    else openGuest(null);
  }
  useEffect(() => {
    if (guest !== null) return;
    init()
      .then(([c, r]) => {
        set(c);
        sign(r);
      })
      .catch((e) => error(e.message));
    window.addEventListener("expired", () => {
      sessionStorage.removeItem("session");
      sign(false);
    });
  }, []);
  return (
    <div className={light ? "app light" : "app"}>
      <style>{`.sl-home{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);min-height:100svh;background:var(--paper)}
.welcome{background:radial-gradient(ellipse at 95% 90%,#194e49,transparent 68%),#102627;color:#faf9ee;padding:clamp(28px,4.5vw,80px) 8%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:clamp(22px,4vh,58px)}
.welcome .brand{font-size:clamp(36px,3vw,48px);font-weight:700;gap:12px;color:white}.welcome .brand svg{color:#8de1ca;width:1.28em;height:1.28em;flex:none}.welcome small{color:#99d6c8;letter-spacing:.12em}
.welcome h2{font:500 clamp(40px,4.45vw,80px)/1.05 Georgia,serif;letter-spacing:-.05em;margin:14px 0 18px;max-width:19ch;text-wrap:balance}
.welcome em{color:#a4e3ce}.welcome p{color:#c5d8d5;max-width:47ch;font-size:16px;margin:0}
.sl-features,.sl-features span{display:flex;align-items:center;gap:5px}.sl-features{flex-wrap:wrap;gap:8px 18px;font-size:13px;margin-top:18px;color:#e3f4ee}.sl-features svg{color:#8de1ca}
.sl-preview{border:1px solid #ffffff29;border-radius:16px;padding:20px 22px 8px;background:#ffffff09;width:min(100%,560px);box-shadow:0 22px 52px #0002}
.sl-preview .line{margin-bottom:14px}.sl-row{width:100%;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto auto;align-items:center;gap:14px;padding:12px 0;border:0;border-radius:0;text-align:left;border-top:1px solid #ffffff26;background:transparent;color:#fff}
.sl-row:hover{background:#ffffff0d}.sl-row>strong{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#eedfbd;color:#2d332a;font-size:12px}
.sl-row:nth-child(3)>strong{background:#bfd8f3}.sl-row:last-child>strong{background:#bddacb}
.sl-row span span,.sl-stage{display:block;color:#c6ddd8;font-size:12px}.sl-stage{text-align:center;width:90px;padding:4px 7px;background:#ffffff0d;border-radius:20px}
.sl-score{color:#aff5dc;font-weight:650;text-align:right}.sl-score span{font-weight:400}
.sl-home .auth{min-height:0;padding:74px 8% 40px;position:relative;grid-template-columns:minmax(0,1fr)}
.sl-home .auth>div{width:min(100%,410px)}.sl-home .auth form{margin:0 0 12px}.sl-home .auth h1{margin-bottom:10px}.sl-home .auth form>p{margin-bottom:20px}
.sl-theme{border-radius:30px;background:transparent;padding:9px 14px}.auth>.sl-theme{position:absolute;right:6%;top:22px}
.sl-password{margin:16px 0}.sl-password label{margin:0}.sl-password>div{position:relative;margin-top:6px}.auth .sl-password input{width:100%;padding-right:48px!important}
.sl-password button{position:absolute;right:3px;top:50%;transform:translateY(-50%);border:none;background:transparent;color:var(--muted);padding:11px}
.sl-password button:hover{color:var(--teal)}.auth .google{font:500 14px Arial,sans-serif;background:white;color:#1f1f1f;border:1px solid #747775;min-height:44px;gap:12px}.auth .google:hover{background:#f5f7fa}
.sl-links,.sl-links button,.sl-footer,.sl-footer button{font-size:13px}.sl-links button,.sl-footer button{padding:5px 0;color:var(--teal);border:0;background:none}.sl-links{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 12px}
.sl-try{width:100%;padding:12px;margin:22px 0 0;color:var(--teal);border-color:var(--teal);background:transparent;font-weight:600;font-size:14px}
.sl-home .sl-hint{text-align:center;font-size:13px;margin:7px 0 22px}
.sl-footer{display:flex;gap:4px 15px;justify-content:center;align-items:center;flex-wrap:wrap;color:var(--muted);font-size:12px;padding-top:15px;border-top:1px solid var(--line)}
.sl-footer a{color:var(--ink)}.sl-footer button{font-size:12px}.sl-footer a:hover,.sl-footer button:hover,.sl-links button:hover{text-decoration:underline}
.sl-demo{max-width:1200px;padding:24px 4%;margin:auto}.sl-demo header{border-bottom:1px solid var(--line);padding-bottom:20px;margin-bottom:22px}
.sl-demo-grid{margin-top:22px;display:grid;grid-template-columns: minmax(300px,2fr) minmax(0,3fr);gap:20px;align-items:start}
.sl-demo-grid>section{background:var(--paper);padding:22px;border:1px solid var(--line);border-radius:14px;min-width:0}
.sl-demo input,.sl-demo pre,.sl-demo-list button,.sl-stats{width:100%}.sl-demo input{margin:16px 0}.sl-demo pre{white-space:pre-wrap;line-height:1.7;overflow-wrap:anywhere;margin:16px 0;font:inherit}
.sl-demo-list{max-height:55vh;overflow:auto;margin-top:12px}.sl-demo-list button{text-align:left;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:12px}
.sl-demo-list span span{display:block;color:var(--muted);font-size:12px}.sl-demo button[aria-pressed=true]{background:var(--wash);color:var(--teal)}
.sl-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:15px 0}.sl-stats div{padding:12px;background:var(--soft);border-radius:9px}.sl-stats small{letter-spacing:0}.sl-stats h2{margin-top:5px}
@media(max-width:1060px){.sl-row{grid-template-columns:auto 1fr auto auto}.sl-row .sl-stage{display:none}}
@media(max-width:800px){.sl-home{display:block}.welcome{padding:24px 6%;gap:18px}.welcome h2{font-size:clamp(30px,6vw,42px);max-width:25ch;margin:4px 0}.welcome .sl-preview,.welcome small,.welcome p,.sl-features{display:none}.sl-home .auth{position:static;padding:26px 6%}.auth>.sl-theme{top:20px;color:white;border-color:#ffffff50}.auth>.sl-theme:hover{background:#ffffff10}.welcome .brand{font-size:clamp(25px,7.5vw,32px);gap:7px}.auth>.sl-theme{right:6%;padding:8px 10px}.sl-demo-grid{grid-template-columns:minmax(0,1fr)}.sl-demo-list{max-height:175px}.sl-demo-grid>section{padding:14px}.sl-stats div{padding:7px}.sl-stats small{font-size:10px}.sl-demo header{gap:16px}}
`}</style>
      {guest !== null ? (
        <GuestDemo
          selected={guest}
          exit={exitDemo}
          theme={theme}
          light={light}
        />
      ) : !config ? (
        <div className="empty">{err || "Opening workspace…"}</div>
      ) : ready ? (
        <Workspace
          config={config}
          exit={async () => {
            await logout();
            sign(false);
          }}
          theme={theme}
          light={light}
        />
      ) : (
        <Auth
          ready={sign}
          config={config}
          light={light}
          theme={theme}
          start={openGuest}
        />
      )}
    </div>
  );
}
function Modal({ title, close, children, wide }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} className={wide ? "wide" : ""}>
      <div className="line">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function JobForm({ current, submit }) {
  const [title, T] = useState(current?.title || ""),
    [jd, J] = useState(current?.jd || ""),
    [skills, S] = useState(current?.skills.join(", ") || ""),
    [demo, D] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(
          { title, jd, skills: skills.trim() ? skills.split(",") : null },
          demo,
        );
      }}
    >
      <label>
        Start from a sample
        <select
          defaultValue=""
          onChange={(e) => {
            const a = samples[e.target.value];
            T(a[0]);
            J(template(a));
            S(a[3] + ", " + a[4]);
          }}
        >
          <option value="" disabled>
            Select a job description
          </option>
          {samples.map((s, i) => (
            <option key={i} value={i}>
              {s[0]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Job title
        <input
          value={title}
          required
          maxLength={110}
          onChange={(e) => T(e.target.value)}
        />
      </label>
      <label>
        Job description
        <textarea
          rows="7"
          required
          minLength={5}
          maxLength={12000}
          value={jd}
          onChange={(e) => {
            J(e.target.value);
            S("");
          }}
        />
      </label>
      <label>
        Skills to compare
        <input
          placeholder="Leave blank to detect, or separate with commas"
          value={skills}
          onChange={(e) => S(e.target.value)}
        />
      </label>
      {!current && (
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={demo}
            onChange={(e) => D(e.target.checked)}
          />{" "}
          Include 20 sample resumes
        </label>
      )}
      <button className="primary">
        {current ? "Save changes" : "Create job"}
      </button>
    </form>
  );
}
function Workspace({ config, exit, theme, light }) {
  const [jobs, J] = useState([]),
    [id, I] = useState(""),
    [result, R] = useState(null),
    [view, V] = useState("Candidates"),
    [modal, M] = useState(""),
    [selected, C] = useState(""),
    [stage, filter] = useState("All stages"),
    [blind, B] = useState(false),
    [search, Q] = useState(""),
    [ranking, S] = useState("combined"),
    [demos, D] = useState([]),
    [busy, W] = useState(true),
    [message, N] = useState(""),
    [err, E] = useState("");
  const [answer, answerWith] = useState(null);
  const [who, identify] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [failure, failed] = useState(false);
  const remember = useRef("");
  const account = useRef(null);
  const upload = useRef(),
    locking = useRef(false);
  async function task(fn) {
    if (locking.current) return;
    locking.current = true;
    W(true);
    E("");
    N("");
    try {
      await fn();
    } catch (e) {
      E(e.message);
    } finally {
      locking.current = false;
      W(false);
    }
  }
  async function load(next = id, q = search, mask = blind, mode = ranking) {
    failed(false);
    try {
    if (!account.current && config.supabase) {
      const user = await currentRecruiter();
      if (!user?.id) throw new Error("Please sign in again.");
      account.current = user.id;
      identify(user.email);
      remember.current = "scoutlens.job." + user.id;
    }
    const all = await api("jobs");
    if (!Array.isArray(all)) throw new Error("Could not read the job list.");
    let preferred = next;
    if (!preferred && remember.current) {
      try { preferred = localStorage.getItem(remember.current); } catch {}
    }
    const key = all.some((x) => x.id === preferred) ? preferred : all[0]?.id;
    J(all);
    setLoaded(true);
    if (key !== id) { R(null); I(key || ""); C(""); }
    if (key && remember.current) {
      try { localStorage.setItem(remember.current,key); } catch {}
    }
    const r = key
      ? await api("jobs/" + key + "/review", "POST", {
          query: q,
          blind: mask,
          semantic: mode === "semantic",
          match_only: mode === "match",
        })
      : null;
    R(r);
    Q(q);
    B(mask);
    S(mode);
    } catch (e) {
      failed(true);
      throw e;
    }
  }
  useEffect(() => {
    task(() => load());
    return observeAccount(uid=>{
      if (account.current && uid !== account.current) window.location.reload();
    });
  }, []);
  const job = result?.job,
    people = result?.people || [],
    chosen = people.find((p) => p.id === selected),
    saved = people.filter((p) => p.saved);
  const shown = people.filter(
    (c) =>
      (stage === "All stages" || c.stage === stage) &&
      (view !== "Shortlist" || c.saved),
  );
  const navigate = (v) => {
    V(v);
    C("");
    filter("All stages");
  };
  const action = (p, method, data) => api("jobs/" + id + "/" + p, method, data);
  const update = (c, data) =>
    task(async () => {
      await action("people/" + c.id, "PATCH", data);
      await load();
    });
  const remove = (c) => {
    if (confirm("Delete " + c.name + " and their notes from this job?"))
      task(async () => {
        await action("people/" + c.id, "DELETE");
        C("");
        await load();
      });
  };
  const add = (path, data) =>
    task(async () => {
      const x = await action(path, "POST", data);
      M("");
      navigate("Candidates");
      await load(id, "");
      N(x.added + " added. " + x.errors.join(" · "));
    });
  function files(list) {
    if (!list.length) return;
    const f = new FormData();
    for (const x of list) f.append("files", x);
    add("upload", f);
    upload.current.value = "";
  }
  function submit(data, demo) {
    task(async () => {
      const edit = modal === "Edit job";
      const key = edit ? id : (await api("jobs", "POST", data)).id;
      if (edit) await api("jobs/" + id, "PATCH", data);
      M("");
      navigate("Candidates");
      await load(key, "");
      if (demo) {
        await api(
          "jobs/" + key + "/demo",
          "POST",
          Array.from({ length: 20 }, (_, i) => i),
        );
        await load(key, "");
      }
    });
  }
  const pages = [
    ["Candidates", Users, people.length],
    ["Shortlist", Bookmark, saved.length],
    ["Interviews", CalendarDays, people.filter((c) => c.meeting).length],
    ["Reports", ChartNoAxesColumn],
  ];
  const toast = (
    <>
      {busy && <div className="note" role="status">{!loaded ? "Opening saved jobs…" : !job && id ? "Jobs loaded. Preparing candidate matches…" : "Working…"}</div>}
      {failure && !busy && <div className="note">The workspace could not refresh. Your saved records may still be available. <button onClick={()=>task(()=>load())}>Retry loading</button></div>}
      {err && <div role="alert">{err}</div>}
      {message && <p className="note">{message}</p>}
    </>
  );
  return (
    <div className="layout">
      <aside>
        {brand}
        <button className="new" onClick={() => M("New job")}>
          <Plus /> New job
        </button>
        <small>Open jobs {loaded && " · " + jobs.length}</small>
        {!loaded && busy && <p>Loading your saved jobs…</p>}
        <div className="jobs">
          {jobs.map((j) => (
            <button
              key={j.id}
              className={j.id === id ? "active" : ""}
              onClick={() =>
                task(async () => {
                  await load(j.id, "");
                  navigate("Candidates");
                })
              }
            >
              <BriefcaseBusiness />
              <span>{j.title}</span>
              <b>{j.total}</b>
            </button>
          ))}
        </div>
        <div className="bottom">
          {who && <div style={{fontSize:12,overflowWrap:"anywhere",padding:"8px 10px",color:"var(--muted)"}}>{who}</div>}
          <button onClick={()=>task(()=>load())} disabled={busy}>Refresh jobs</button>
          <button onClick={theme}>
            {light ? <Moon /> : <Sun />}
            {light ? "Dark" : "Light"} theme
          </button>
          <button onClick={() => task(exit)}>
            <LogOut /> Sign out
          </button>
        </div>
      </aside>
      <main>
        {!modal && toast}
        {loaded && !jobs.length && !busy && !failure && (
          <div className="first">
            <small>Recruiter workspace</small>
            <h1>What role are you hiring for?</h1>
            {who && <p>No jobs found for {who}. If you expected saved jobs, check which account you used.</p>}
            <p>
              Create a job or try the workspace with a sample description and 20
              fictional resumes.
            </p>
            <button className="primary" onClick={() => M("New job")}>
              <Plus /> Create your first job
            </button>
            <section className="samples">
              {samples.map((a) => (
                <button
                  key={a[0]}
                  onClick={() =>
                    submit(
                      {
                        title: a[0],
                        jd: template(a),
                        skills: (a[3] + ", " + a[4]).split(", "),
                      },
                      true,
                    )
                  }
                >
                  <span>
                    {a[0]}
                    <p>
                      {a[1]} · {a[2]}
                    </p>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </section>
          </div>
        )}
        {job && (
          <>
            <div className="line">
              <div>
                <small>Recruiting / {config.storage}</small>
                <h1>{job.title}</h1>
              </div>
              <div className="buttons">
                <button onClick={() => M("Edit job")}>Edit job</button>
                <button
                  aria-label="Delete job"
                  onClick={() => {
                    if (
                      prompt("This permanently deletes all resumes, interviews and notes for this job. Type the job title to confirm: " + job.title) === job.title
                    )
                      task(async () => {
                        await api("jobs/" + id, "DELETE");
                        navigate("Candidates");
                        await load("", "");
                      });
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            </div>
            <details className="jd">
              <summary>Job description · {job.skills.length} skills</summary>
              <p className="whitespace-pre-wrap">{job.jd}</p>
              <Tags items={job.skills} />
            </details>
            <nav>
              {pages.map(([name, Icon, n]) => (
                <button
                  key={name}
                  className={view === name ? "active" : ""}
                  onClick={() => navigate(name)}
                >
                  <Icon />
                  {name} {n != null && <b>{n}</b>}
                </button>
              ))}
            </nav>
            <div className="line my-5">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={blind}
                  onChange={() =>
                    task(async () => {
                      C("");
                      await load(id, search, !blind);
                    })
                  }
                />
                <EyeOff /> Blind review
              </label>
              <div className="buttons">
                <button
                  onClick={() => {
                    answerWith(null);
                    M("Ask Catalyst");
                  }}
                >
                  <Search />
                  Ask Catalyst
                </button>
                {!blind && (
                  <button
                    onClick={() =>
                      task(async () => {
                        D(await api("demos"));
                        M("Sample resumes");
                      })
                    }
                  >
                    <BookOpen />
                    Samples
                  </button>
                )}
                <button className="primary" onClick={() => M("Upload resumes")}>
                  <Upload />
                  Upload resumes
                </button>
              </div>
            </div>
            {view === "Reports" ? (
              <Reports key={id} people={people} result={result} search={search} {...{action,load,job,config,blind,task}} />
            ) : view === "Interviews" ? (
              <section>
                {people
                  .filter((c) => c.meeting)
                  .sort((a, b) => a.meeting.localeCompare(b.meeting))
                  .map((c) => (
                    <div className="line item" key={c.id}>
                      <button className="bare" onClick={() => C(c.id)}>
                        {c.name}
                      </button>
                      <span>{date(c.meeting)}</span>
                      <button onClick={() => calendar({...c,link:c.interview?.link}, job.title)}>
                        Calendar file
                      </button>
                    </div>
                  ))}
                {!people.some((c) => c.meeting) && (
                  <p>
                    Open a candidate and select Interview to schedule a meeting.
                  </p>
                )}
              </section>
            ) : (
              <>
                <form
                  className="search"
                  key={id + search}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const q = new FormData(e.target).get("q");
                    task(() => load(id, q));
                  }}
                >
                  <Search />
                  <input
                    aria-label="Search resumes"
                    name="q"
                    placeholder="Find candidates with Python, SQL and AWS"
                    defaultValue={search}
                    maxLength={1200}
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => task(() => load(id, ""))}
                    >
                      Clear
                    </button>
                  )}
                  <button>Rank</button>
                </form>
                <div className="line my-4">
                  <div className="buttons">
                    <select
                      value={stage}
                      aria-label="Stage"
                      onChange={(e) => filter(e.target.value)}
                    >
                      {["All stages", ...stages].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <select
                      value={ranking}
                      aria-label="Rank by"
                      onChange={(e) => {
                        const mode = e.target.value;
                        task(() => load(id, search, blind, mode));
                      }}
                    >
                      <option value="combined">Combined · 60/40</option>
                      <option value="match">Match only</option>
                      <option value="semantic">Meaning only</option>
                    </select>
                  </div>
                  <div className="buttons">
                    <button
                      disabled={!saved.length}
                      onClick={() => M("Compare shortlist")}
                    >
                      <Columns2 />
                      Compare {saved.length}
                    </button>
                    <button disabled={!shown.length} onClick={() => csv(shown)}>
                      <Download />
                      CSV
                    </button>
                  </div>
                </div>
                <p className="my-2">
                  {ranking === "combined"
                    ? "60% match + 40% simulated interest. The simulation sends no messages. Use Match only for resume review."
                    : ranking === "match" ? "Ranked by job fit alone. Simulated replies do not affect this order."
                    : "Ranked by MiniLM semantic similarity alone."}
                </p>
                {search && (
                  <p>Reranked by “{search}” · All candidates remain visible.</p>
                )}
                <div className={"work " + (chosen ? "split" : "")}>
                  <div>
                    <div className="table">
                      <table>
                        <thead>
                          <tr>
                            <th>Candidate</th>
                            <th>{ranking === "combined" ? "Combined" : ranking === "match" ? "Match" : "Meaning"}</th>
                            {!chosen && <th>Match / Sim. interest</th>}
                            {!chosen && <th>Matched skills</th>}
                            <th>Stage</th>
                            <th>Save</th>
                          </tr>
                        </thead>
                        <tbody>
                          {shown.map((c) => (
                            <tr
                              key={c.id}
                              className={selected === c.id ? "selected" : ""}
                            >
                              <td>
                                <button
                                  className="person"
                                  onClick={() => C(c.id)}
                                >
                                  <div className="avatar">
                                    {c.name
                                      .split(" ")
                                      .map((x) => x[0])
                                      .slice(0, 2)
                                      .join("")}
                                  </div>
                                  <div>
                                    {c.name}
                                    <p>{blind ? "Identity hidden" : c.role}</p>
                                  </div>
                                </button>
                              </td>
                              <td>
                                <b>{c.score}%</b>
                                <progress value={c.score} max="100" />
                              </td>
                              {!chosen && <td>{c.match ?? c.score} / {c.interest ?? "—"}</td>}
                              {!chosen && (
                                <td>
                                  <Tags items={c.yes.slice(0, 2)} />
                                  {c.yes.length > 2
                                    ? " +" + (c.yes.length - 2)
                                    : ""}
                                </td>
                              )}
                              <td>
                                <select
                                  aria-label={"Stage for " + c.name}
                                  value={c.stage}
                                  onChange={(e) =>
                                    update(c, { stage: e.target.value })
                                  }
                                >
                                  {stages.map((s) => (
                                    <option key={s}>{s}</option>
                                  ))}
                                </select>
                              </td>
                              <td>
                                <button
                                  className="bare"
                                  aria-label={"Save " + c.name}
                                  aria-pressed={c.saved}
                                  onClick={() => update(c, { saved: !c.saved })}
                                >
                                  <Bookmark
                                    fill={c.saved ? "currentColor" : "none"}
                                  />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {!shown.length && (
                        <div className="empty">
                          {people.length
                            ? "No candidates in this view."
                            : "Add resumes or choose sample profiles to begin."}
                        </div>
                      )}
                    </div>
                    <p>
                      {shown.length} of {people.length} · {result.ms} ms ·
                      Scores support manual review.
                    </p>
                  </div>
                  {chosen && (
                    <Detail
                      key={chosen.id + search + blind}
                      {...{
                        c: chosen,
                        blind,
                        job,
                        config,
                        update,
                        remove,
                        action,
                        task,
                        load,
                        ranking,
                      }}
                      close={() => C("")}
                    />
                  )}
                </div>
              </>
            )}
            {view === "Interviews" && chosen && (
              <Detail
                key={chosen.id + String(blind)}
                c={chosen}
                {...{
                  blind,
                  job,
                  config,
                  update,
                  remove,
                  action,
                  task,
                  load,
                  ranking,
                }}
                close={() => C("")}
              />
            )}
          </>
        )}
        <input
          hidden
          type="file"
          multiple
          ref={upload}
          accept=".pdf,.docx,.txt,.csv,.png,.jpg,.jpeg"
          onChange={(e) => files(e.target.files)}
        />
        {modal && (
          <Modal
            title={modal}
            close={() => M("")}
            wide={modal === "Compare shortlist"}
          >
            {toast}
            {["New job", "Edit job"].includes(modal) && (
              <JobForm
                current={modal === "Edit job" ? job : null}
                submit={submit}
              />
            )}
            {modal === "Ask Catalyst" && (
              <>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const query = new FormData(e.target).get("question");
                    task(async () =>
                      answerWith(await action("ask", "POST", { query, blind })),
                    );
                  }}
                >
                  <label>
                    Search this job by skills, stage or interview status
                    <input
                      name="question"
                      required
                      maxLength={1200}
                      placeholder="Who has Python and AWS?"
                    />
                  </label>
                  <button className="primary">Ask</button>
                </form>
                <p>
                  Try “Top 3 with Python and SQL”, “How many are shortlisted?”
                  or “Upcoming interviews”. Uses local skill and stage filters
                  with semantic search.
                </p>
                {answer && (
                  <>
                    <h3>{answer.count} results</h3>
                    <p>{answer.explanation}</p>
                    {answer.items.map((a) => (
                      <button
                        key={a.id}
                        className="line w-full my-2"
                        onClick={() => {
                          navigate("Candidates");
                          C(a.id);
                          M("");
                        }}
                      >
                        <span>
                          {a.name} · {a.stage}
                        </span>
                        <span>
                          {a.meeting ? date(a.meeting) : a.skills.join(", ")}
                        </span>
                      </button>
                    ))}
                  </>
                )}
              </>
            )}
            {modal === "Upload resumes" && (
              <>
                <button
                  className="drop"
                  disabled={busy}
                  onClick={() => upload.current.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (!busy) files(e.dataTransfer.files);
                  }}
                >
                  <Upload />
                  {busy ? "Reading resumes…" : "Choose files or drop them here"}
                </button>
                <p>
                  PDF, JPG, PNG, DOCX, TXT or CSV · 5 MB each · 100 per job.
                  PDFs can have up to 25 pages, including 5 scanned pages.
                  CSV needs name and skills or resume.
                </p>
                <p>
                  English scans are read automatically with OCR. Use clear, upright
                  images and check the extracted text before reviewing matches.
                </p>
                <p>
                  Extracted text is saved on your server. Only upload resumes
                  you have permission to process.
                </p>
              </>
            )}
            {modal === "Sample resumes" && (
              <>
                <button
                  className="primary"
                  onClick={() =>
                    add(
                      "demo",
                      demos.map((d) => d.id),
                    )
                  }
                >
                  Add all 20 samples
                </button>
                {demos.map((d) => (
                  <div className="line item" key={d.id}>
                    <details>
                      <summary>
                        {d.name} · {d.role}
                      </summary>
                      <p className="whitespace-pre-wrap">{d.text}</p>
                    </details>
                    <button onClick={() => add("demo", [d.id])}>Add</button>
                  </div>
                ))}
              </>
            )}
            {modal === "Compare shortlist" && (
              <div className="table">
                <button onClick={()=>csv(saved)}>Download comparison CSV</button>
                <table>
                  <thead>
                    <tr>
                      <th>Skill</th>
                      {saved.map((c) => (
                        <th key={c.id}>
                          {c.name} · {c.score}%
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[["Match",c=>c.match],["Simulated interest",c=>c.interest],["Combined",c=>c.combined],["Stage",c=>c.stage],["Skill coverage",c=>c.coverage==null?"—":c.coverage+"%"],["Semantic match",c=>c.semantic+"%"],["To verify",c=>c.no.join(", ")||"—"],["Interview",c=>c.meeting?new Date(c.meeting).toLocaleString():"Unscheduled"]].map(([label,value])=>
                      <tr key={label}><td><b>{label}</b></td>{saved.map(c=><td key={c.id}>{value(c)}</td>)}</tr>)}
                    {result.skills.map((s) => (
                      <tr key={s}>
                        <td>{s}</td>
                        {saved.map((c) => (
                          <td key={c.id}>
                            {c.yes.includes(s) ? "Found" : "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Modal>
        )}
      </main>
    </div>
  );
}
function Tags({ items }) {
  return (
    <>
      {items.map((x) => (
        <span className="tag" key={x}>
          {x}
        </span>
      ))}
    </>
  );
}
function interviewStatus(c) {
  if (c.interview?.complete) return "Completed";
  if (c.interview?.answered || c.interview?.elapsed) return "In progress";
  if (c.meeting) return "Scheduled";
  return c.interview ? "Draft" : "Not started";
}
async function fetchPDF(action, c) {
  const { pdf } = await action("people/" + c.id + "/interview/report", "GET");
  download(
    "Catalyst-" + c.name.replace(/[^a-z0-9_-]/gi, "-") + "-interview.pdf",
    Uint8Array.from(atob(pdf), (v) => v.charCodeAt(0)),
    "application/pdf",
  );
}
function InterviewReports({ people, action, load, job, config, blind, task }) {
  const [filter, setFilter] = useState("All"),
    [query, setQuery] = useState(""),
    [selected, open] = useState(null);
  const selectedCandidate = people.find((c) => c.id === selected);
  const rows = people.filter(
    (c) =>
      (filter === "All" || interviewStatus(c) === filter) &&
      c.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section style={{ gridColumn: "1 / -1", minWidth: 0 }}>
      <div className="line">
        <h2>Interview reports</h2>
        <button onClick={() => task(() => load())}>Refresh reports</button>
      </div>
      {blind ? (
        <p>
          Turn off blind review to see interview answers and download private
          reports.
        </p>
      ) : (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(128px,1fr))",
              gap: 12,
              margin: "16px 0",
            }}
          >
            {[
              "All",
              "Not started",
              "Scheduled",
              "In progress",
              "Completed",
              "Draft",
            ].map((label) => (
              <button
                key={label}
                aria-pressed={filter === label}
                onClick={() => setFilter(label)}
                style={{
                  display: "block",
                  textAlign: "left",
                  background: filter === label ? "var(--wash)" : "var(--soft)",
                  borderColor: filter === label ? "var(--teal)" : "transparent",
                }}
              >
                <small>{label === "All" ? "Candidates" : label}</small>
                <div style={{ fontSize: 22, fontWeight: 600 }}>
                  {label === "All"
                    ? people.length
                    : people.filter((c) => interviewStatus(c) === label).length}
                </div>
              </button>
            ))}
          </div>
          <div className="line">
            <input
              type="search"
              aria-label="Find an interview report"
              placeholder="Search by candidate"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <small>{rows.length} results · PDFs include private feedback</small>
          </div>
          <div style={{ maxHeight: 345, overflow: "auto", marginTop: 12 }}>
            <table>
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Interview</th>
                  <th>Answered</th>
                  <th>Decision</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <b>{c.name}</b>
                      <div>
                        <small>{date(c.meeting)}</small>
                      </div>
                    </td>
                    <td>{interviewStatus(c)}</td>
                    <td>{c.interview?.answered || 0} / 13</td>
                    <td>{c.interview?.decision || "Pending"}</td>
                    <td>
                      <div className="buttons">
                        <button onClick={() => open(c.id)}>
                          {c.interview ? "Review" : "Start"}
                        </button>
                        <button
                          aria-label={"Download PDF for " + c.name}
                          onClick={() => task(() => fetchPDF(action, c))}
                        >
                          <Download />
                          PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p>No interviews match this view.</p>}
          </div>
          {selectedCandidate && (
            <InterviewDesk
              c={selectedCandidate}
              {...{ job, config, action, load }}
              initialTab={
                selectedCandidate.interview ? "Feedback" : "Questions"
              }
              close={() => open(null)}
            />
          )}
        </>
      )}
    </section>
  );
}

function Reports({ people, result, search, ...workspace }) {
  const u = result.usage;
  function report() {
    const lines = [
      result.job.title,
      "Catalyst recruiter report · " + new Date().toLocaleDateString(),
      people.length +
        " candidates · " +
        people.filter((c) => c.saved).length +
        " shortlisted",
      "Review criteria — " +
        (search || result.skills.join(", ") || result.job.title),
      ...stages.map(
        (s) => s + " · " + people.filter((c) => c.stage === s).length,
      ),
      "",
      ...people.flatMap((c) => [
        c.name +
          " · Match " +
          c.match +
          " · Simulated interest " +
          c.interest +
          " · Combined " +
          c.combined +
          " · " +
          c.stage +
          (c.saved ? " · Shortlisted" : ""),
        "Found — " + (c.yes.join(", ") || "None"),
        "To verify — " + (c.no.join(", ") || "None"),
        "Interview — " +
          (c.meeting ? new Date(c.meeting).toLocaleString() : "Unscheduled"),
        c.interview
          ? interviewStatus(c) +
            " · " +
            c.interview.answered +
            "/13 answered · " +
            c.interview.decision
          : "",
        "",
      ]),
    ];
    download("catalyst-report.txt", lines.join("\n"));
  }
  return (
    <div className="reports">
      <InterviewReports people={people} {...workspace} />
      <section>
        <h2>Hiring pipeline</h2>
        <div className="buttons my-4">
          <button onClick={report}>Download report</button>
          <button disabled={!people.length} onClick={() => csv(people)}>
            Export CSV
          </button>
        </div>
        {stages.map((s) => {
          const n = people.filter((p) => p.stage === s).length;
          return (
            <div key={s} className="line my-4">
              <span>{s}</span>
              <progress value={n} max={people.length || 1} />
              <b>{n}</b>
            </div>
          );
        })}
      </section>
      <section>
        <h2>Ranking performance</h2>
        {[
          ["Profiles", people.length],
          [
            "Saved in first five",
            people.slice(0, 5).filter((p) => p.saved).length +
              " / " +
              Math.min(people.length, 5),
          ],
          ["Review time", result.ms + " ms"],
          ["Groq requests", u.calls],
          ["Input / output tokens", u.inputs + " / " + u.outputs],
          [
            "Estimated Groq cost",
            u.calls
              ? u.usd == null
                ? "Rates unset"
                : "$" + u.usd.toFixed(6)
              : "$0",
          ],
        ].map(([l, v]) => (
          <div className="line item" key={l}>
            <span>{l}</span>
            <b>{v}</b>
          </div>
        ))}
        <p>
          Shortlist overlap reflects your selections, not a validated accuracy
          measure. {search ? "Based on your current search." : ""}
        </p>
      </section>
    </div>
  );
}
const dimensions = [
  "Technical knowledge",
  "Problem solving",
  "Project understanding",
  "Communication",
  "Role-specific knowledge",
];
function InterviewDesk({ c, job, action, config, close, load, initialTab }) {
  const [doc, setDoc] = useState(null),
    [section, show] = useState(initialTab),
    [error, fail] = useState(""),
    [dirty, change] = useState(false),
    [busy, lock] = useState(false),
    [running, run] = useState(false),
    [now, tick] = useState(Date.now()),
    [status, note] = useState(""),
    [summary, highlights] = useState(null),
    [invite, preview] = useState(""),
    [kind, setKind] = useState("Invitation");
  const base = "people/" + c.id + "/",
    path = base + "interview";
  const started = useRef(0),
    dialog = useRef(null);
  useEffect(() => {
    let alive = true;
    dialog.current.showModal();
    action(path, "GET")
      .then((data) => {
        if (alive) setDoc(data);
      })
      .catch((e) => {
        if (alive) fail(e.message);
      });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (!dirty && !running) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, running]);
  const elapsed = (at = Date.now()) =>
    (doc?.elapsed || 0) +
    (running ? Math.floor((at - started.current) / 1000) : 0);
  const seconds = Math.max(0, elapsed(now));
  const edit = (patch) => {
    setDoc((d) => ({ ...d, ...patch }));
    change(true);
    note("");
    highlights(null);
    if ("meeting" in patch || "link" in patch) preview("");
  };
  const listEdit = (key, i, value) =>
    edit({ [key]: doc[key].map((v, n) => (n === i ? value : v)) });
  const toggle = () => {
    if (running) {
      edit({ elapsed: elapsed() });
      run(false);
    } else {
      started.current = Date.now();
      tick(started.current);
      run(true);
      note("");
    }
  };
  const dismiss = () => {
    if (
      !busy &&
      (!(dirty || running) ||
        confirm("Discard unsaved edits and timer progress?"))
    )
      close();
  };
  const execute = async (fn) => {
    if (busy) return;
    lock(true);
    fail("");
    note("");
    try {
      await fn();
    } catch (e) {
      fail(e.message);
    } finally {
      lock(false);
    }
  };
  async function save(extra = {}) {
    const record = { ...doc, ...extra, elapsed: elapsed() };
    if (running) {
      run(false);
      edit({ elapsed: record.elapsed });
    }
    const result = await action(path, "PUT", record);
    setDoc({ ...record, version: result.version });
    change(false);
    note("Interview saved");
    highlights(null);
    await load();
    return record;
  }
  const follow = () =>
    execute(async () => {
      const result = await action(base + "follow-up", "POST", {
        question: q.question,
        answer: doc.answers[i],
      });
      listEdit("probes", i, result.question);
    });
  const report = () =>
    execute(async () => {
      if (dirty || running || !doc.version) await save();
      await fetchPDF(action, c);
    });
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const slot = doc?.meeting
    ? new Date(doc.meeting).toLocaleString([], {
        dateStyle: "full",
        timeStyle: "short",
      }) +
      " (" +
      timeZone +
      ")"
    : "";
  const subject = "Interview " + kind.toLowerCase() + " · " + job.title;
  function prepare() {
    const body =
      kind === "Cancellation"
        ? "We need to cancel the interview for " +
          job.title +
          " scheduled for " +
          slot +
          ". Please disregard the previous invitation."
        : "We’d like to " +
          (kind === "Reschedule" ? "reschedule" : "schedule") +
          " a 30-minute interview for the " +
          job.title +
          " position.\n\n" +
          slot +
          (doc.link ? "\nJoin here: " + doc.link : "") +
          "\n\nPlease reply to confirm or suggest another time.";
    preview("Hi " + c.name.split(" ")[0] + ",\n\n" + body + "\n\nThank you.");
  }
  const sendInvite = () =>
    execute(async () => {
      if (
        c.demo ||
        !c.email ||
        !invite.trim() ||
        !confirm(
          "Send this invitation to " +
            c.email +
            "?\n\n" +
            subject +
            "\n\n" +
            invite,
        )
      )
        return;
      if (config.mail) {
        await action(base + "email", "POST", {
          approved: true,
          to: c.email,
          subject,
          message: invite,
        });
        note("Accepted by the mail server.");
        preview("");
      } else
        window.location.href =
          "mailto:" +
          encodeURIComponent(c.email) +
          "?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(invite);
    });
  const i = doc?.index,
    q = doc?.guide?.[i],
    count = doc?.answers.filter((v) => v.trim()).length;
  return (
    <dialog
      aria-label="Interview workspace"
      className="wide hiring"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
    >
      <style>
        {
          ".hiring{width:min(1050px,96vw);max-height:94dvh;background:var(--paper)}.hiring h2,.hiring h3{margin:0}.hiring small{color:var(--muted)}.hiring .deskBody{display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,32%);gap:22px;margin-top:18px}.hiring aside{background:var(--soft);border-radius:10px;padding:16px;position:static;display:block;width:auto;height:auto;overflow:auto;max-height:54vh}.hiring aside pre{white-space:pre-wrap;font:inherit;line-height:1.65}.hiring fieldset{min-width:0;border:0;padding:0}.hiring .step{color:var(--teal);font-weight:600}.hiring label{margin:12px 0}.hiring .foot{position:sticky;bottom:-22px;background:var(--paper);border-top:1px solid var(--line);padding:14px 0;margin-top:16px}.hiring .pick{background:var(--wash);color:var(--teal)}.hiring progress{accent-color:var(--teal);width:100%;height:6px}.hiring .rubric{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px}.hiring .rubric label{margin:0}.hiring .clock{font-variant-numeric:tabular-nums}.hiring summary{cursor:pointer}.hiring .prompt{font-size:18px;line-height:1.4;margin:12px 0}.hiring .rowgap{margin-top:16px}@media(max-width:720px){.hiring .deskBody{display:block}.hiring aside{margin-top:15px;max-height:230px}.hiring{padding:14px}.hiring .foot{bottom:-14px}}"
        }
      </style>
      <div className="line">
        <div>
          <small>{job.title} · Interview</small>
          <h2>{c.name}</h2>
        </div>
        {doc && (
          <div className="buttons">
            <b className="clock">
              {String(Math.floor(seconds / 60)).padStart(2, "0")}:
              {String(seconds % 60).padStart(2, "0")}
            </b>
            <button disabled={busy} onClick={toggle}>
              {running ? "Pause" : seconds ? "Resume timer" : "Start timer"}
            </button>
          </div>
        )}
        <button disabled={busy} aria-label="Close interview" onClick={dismiss}>
          <X />
        </button>
      </div>
      {!doc && !error && <p>Preparing interview guide…</p>}
      {doc && (
        <fieldset disabled={busy}>
          <div className="buttons">
            {["Questions", "Schedule", "Feedback"].map((s) => (
              <button
                key={s}
                aria-pressed={section === s}
                className={section === s ? "pick" : ""}
                onClick={() => show(s)}
              >
                {s}
              </button>
            ))}
            <small>
              {count} of 13 answered{doc.complete ? " · Completed" : ""}
            </small>
          </div>
          <progress value={count} max="13" aria-label="Answered questions" />
          {section === "Questions" && (
            <div className="deskBody">
              <div>
                <div className="line">
                  <span className="step">
                    {q.category} · {q.difficulty}
                  </span>
                  <select
                    aria-label="Question number"
                    value={i}
                    onChange={(e) => edit({ index: Number(e.target.value) })}
                  >
                    {doc.guide.map((r, n) => (
                      <option value={n} key={n}>
                        {doc.answers[n].trim() ? "✓ " : ""}Question {n + 1} / 13
                      </option>
                    ))}
                  </select>
                </div>
                <h3 className="prompt">{q.question}</h3>
                <details key={i}>
                  <summary>Answer guide and suggested follow-up</summary>
                  <p>{q.expected}</p>
                  <p>{q.probe}</p>
                </details>
                <label>
                  Candidate answer
                  <textarea
                    rows="5"
                    maxLength={4000}
                    value={doc.answers[i]}
                    placeholder="Record the response in the candidate’s own words…"
                    onChange={(e) => listEdit("answers", i, e.target.value)}
                  />
                </label>
                <button disabled={!doc.answers[i].trim()} onClick={follow}>
                  Suggest follow-up
                </button>
                {doc.probes[i] && (
                  <div className="note rowgap">
                    <small>MiniLM suggestion</small>
                    <p>{doc.probes[i]}</p>
                    <button onClick={() => listEdit("probes", i, "")}>
                      Remove suggestion
                    </button>
                  </div>
                )}
                <div className="line rowgap">
                  <button disabled={!i} onClick={() => edit({ index: i - 1 })}>
                    Previous
                  </button>
                  <button
                    className="primary"
                    onClick={() =>
                      i === 12 ? show("Feedback") : edit({ index: i + 1 })
                    }
                  >
                    {i === 12 ? "Review feedback" : "Next question"}
                  </button>
                </div>
              </div>
              <aside>
                <details open>
                  <summary>Resume · {c.name}</summary>
                  <pre>{c.resume}</pre>
                </details>
                <details>
                  <summary>Role requirements</summary>
                  <pre>{job.jd}</pre>
                </details>
              </aside>
            </div>
          )}
          {section === "Schedule" && (
            <div className="deskBody">
              <div>
                <h3>Interview time</h3>
                <label>
                  Start · 30 minutes · {timeZone}
                  <input
                    type="datetime-local"
                    value={local(doc.meeting)}
                    onChange={(e) =>
                      edit({
                        meeting: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : "",
                      })
                    }
                  />
                </label>
                <label>
                  Meeting link (optional)
                  <input
                    type="url"
                    maxLength={500}
                    placeholder="https://meet.google.com/…"
                    value={doc.link}
                    onChange={(e) => edit({ link: e.target.value.trim() })}
                  />
                </label>
                <div className="buttons">
                  <button
                    className="primary"
                    disabled={!doc.meeting}
                    onClick={() => execute(() => save())}
                  >
                    {c.meeting ? "Update time and link" : "Save interview"}
                  </button>
                  {c.meeting && (
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "Remove the scheduled time? This will not send an email.",
                          )
                        )
                          execute(async () => {
                            await save({ meeting: "", link: "" });
                            preview("");
                          });
                      }}
                    >
                      Unschedule
                    </button>
                  )}
                  {doc.meeting && !dirty && (
                    <button
                      onClick={() =>
                        calendar(
                          { ...c, meeting: doc.meeting, link: doc.link },
                          job.title,
                        )
                      }
                    >
                      Download .ics
                    </button>
                  )}
                </div>
                <p>
                  Save a time before preparing an invitation. For cancellations,
                  notify the candidate before unscheduling.
                </p>
                {doc.meeting && !busy && !dirty && (
                  <>
                    <label>
                      Email type
                      <select
                        value={kind}
                        onChange={(e) => {
                          setKind(e.target.value);
                          preview("");
                        }}
                      >
                        {["Invitation", "Reschedule", "Cancellation"].map(
                          (s) => (
                            <option key={s}>{s}</option>
                          ),
                        )}
                      </select>
                    </label>
                    <button onClick={prepare}>Preview invitation</button>
                    {invite !== "" && (
                      <>
                        <label>
                          {subject}
                          <textarea
                            rows="8"
                            maxLength={5000}
                            value={invite}
                            onChange={(e) => preview(e.target.value)}
                          />
                        </label>
                        <button
                          disabled={c.demo || !c.email || !invite.trim()}
                          onClick={sendInvite}
                        >
                          {config.mail
                            ? "Approve and send invitation"
                            : "Open invitation in mail app"}
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
              <aside>
                <h3>{slot ? "Meeting details" : "No meeting selected"}</h3>
                <p>{slot}</p>
                <p>{doc.link}</p>
                <p>
                  {c.demo
                    ? "Sample candidate · Sending disabled"
                    : c.email || "No email address found"}
                </p>
                <p>
                  Only the reviewed message is shared. Your notes and ratings
                  stay private.
                </p>
              </aside>
            </div>
          )}
          {section === "Feedback" && (
            <>
              <div className="line rowgap">
                <h3>Recruiter assessment</h3>
                <small>Separate from ranking</small>
              </div>
              <p>
                Record your own ratings from 1 to 5. Leave any area you did not
                assess unrated.
              </p>
              <div className="rubric">
                {dimensions.map((d, n) => (
                  <label key={d}>
                    {d}
                    <select
                      value={doc.ratings[n]}
                      onChange={(e) =>
                        listEdit("ratings", n, Number(e.target.value))
                      }
                    >
                      {[0, 1, 2, 3, 4, 5].map((r) => (
                        <option value={r} key={r}>
                          {r ? r + " / 5" : "Unrated"}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <label>
                Private notes
                <textarea
                  rows="4"
                  maxLength={3000}
                  value={doc.notes}
                  onChange={(e) => edit({ notes: e.target.value })}
                />
              </label>
              <label>
                Recruiter decision
                <select
                  value={doc.decision}
                  onChange={(e) => edit({ decision: e.target.value })}
                >
                  {[
                    "Pending",
                    "Next round",
                    "Hold",
                    "Offer",
                    "Do not proceed",
                  ].map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
              <div className="buttons">
                <button
                  disabled={!count}
                  onClick={() =>
                    execute(async () => {
                      if (dirty || running || !doc.version) await save();
                      highlights(
                        (await action(path + "/summary", "GET")).highlights,
                      );
                    })
                  }
                >
                  Save and summarize answers
                </button>
                <button
                  onClick={() =>
                    execute(() => save({ complete: !doc.complete }))
                  }
                >
                  {doc.complete ? "Reopen interview" : "Mark complete"}
                </button>
              </div>
              {summary && (
                <>
                  <h3 className="rowgap">Answer highlights</h3>
                  <small>
                    Excerpts selected by MiniLM for relevance to this job
                  </small>
                  {summary.map((h) => (
                    <p key={h.number}>
                      Q{h.number} · {h.excerpt}
                    </p>
                  ))}
                </>
              )}
              {count < 13 && (
                <details className="rowgap">
                  <summary>{13 - count} unanswered questions</summary>
                  {doc.guide.map(
                    (g, n) =>
                      !doc.answers[n].trim() && (
                        <p key={n}>
                          <button
                            onClick={() => {
                              edit({ index: n });
                              show("Questions");
                            }}
                          >
                            Q{n + 1}
                          </button>{" "}
                          {g.question}
                        </p>
                      ),
                  )}
                </details>
              )}
              <p>
                The PDF includes private feedback and candidate answers. Keep it
                within your hiring team.
              </p>
            </>
          )}
        </fieldset>
      )}
      <div className="foot">
        {error && <div role="alert">{error}</div>}
        {doc && (
          <div className="line">
            <small role="status">
              {busy
                ? "Working…"
                : status ||
                  (dirty || running
                    ? "Unsaved changes"
                    : doc.version
                      ? "Saved interview"
                      : "New interview")}
            </small>
            <div className="buttons">
              <button disabled={busy} onClick={report}>
                {dirty || running ? "Save & download PDF" : "Download PDF"}
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  execute(async () => {
                    await save();
                    close();
                  })
                }
              >
                Save &amp; close
              </button>
              <button
                className="primary"
                disabled={busy}
                onClick={() => execute(() => save())}
              >
                {running ? "Pause and save" : "Save progress"}
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
function Detail({
  c,
  job,
  blind,
  config,
  update,
  remove,
  close,
  action,
  task,
  load,
  ranking,
}) {
  const [tab, T] = useState("Match"),
    [ai, A] = useState(null),
    [desk, openDesk] = useState(null),
    [subject, S] = useState(job.title + " opportunity");
  const initial = [
    "Hi " + c.name.split(" ")[0] + ",",
    "I’m recruiting for the " + job.title + " position." +
      (c.yes?.length ? " Your experience with " + c.yes.slice(0,2).join(" and ") + " caught my attention." : ""),
    "Could you reply with your thoughts on these three questions?",
    "1. How does this role fit your career goals?",
    "2. What salary range and work location would you prefer?",
    "3. When could you start, and would you be available for a short interview?",
    "Thanks for your time.",
  ].join("\n\n");
  const [draft, D] = useState(initial);
  const [guide, setGuide] = useState(null);
  const rounds = ["Role interest", "Pay & location", "Availability & interview"];
  const weights = [40, 30, 30];
  const messages = c.messages || [];
  const path = "people/" + c.id + "/";
  const generate = () => {
    if (
      confirm(
        "Send the job description and resume text with basic contact redaction to Groq? Other identifying details may remain.",
      )
    )
      task(async () => {
        A(await action(path + "insights", "POST", { approved: true }));
        await load();
      });
  };
  function send() {
    if (
      !confirm(
        "Send this exact email to " +
          c.email +
          "?\n\n" +
          subject +
          "\n\n" +
          draft,
      )
    )
      return;
    if (config.mail)
      task(async () => {
        await action(path + "email", "POST", {
          approved: true,
          to: c.email,
          subject,
          message: draft,
        });
        alert("Accepted by the mail server.");
      });
    else
      window.location.href =
        "mailto:" +
        encodeURIComponent(c.email) +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(draft);
  }
  return (
    <section className="detail">
      <div className="line">
        <h2>{c.name}</h2>
        <button onClick={close} aria-label="Close review">
          <X />
        </button>
      </div>
      <p>
        {c.demo ? "Sample profile" : "Uploaded resume"} · {c.stage}
      </p>
      <nav>
        {(blind
          ? ["Match", "Interview"]
          : ["Match", "Conversation", "Interview", "Resume"]
        ).map((t) => (
          <button
            className={t === tab ? "active" : ""}
            key={t}
            onClick={() => T(t)}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === "Match" && (
        <>
          <div className="line my-5">
            {[
              ["Match", c.match ?? c.score],
              ["Sim. interest", c.interest],
              ["Combined", c.combined],
            ].map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <h2>{value ?? "—"}</h2>
              </div>
            ))}
          </div>
          {c.combined != null && <>
            <p>0.6 × {c.match} + 0.4 × {c.interest} = <strong>{c.combined}</strong> / 100</p>
            <p>Ranked by {ranking === "semantic" ? "meaning" : ranking === "match" ? "match" : "combined score"}. Interest comes from three fictional replies. Verify interest directly before making decisions.</p>
            <details className="my-4">
              <summary>How these scores were calculated</summary>
              <h3>Match</h3>
              {Object.entries(c.match_parts).map(([key, value]) =>
                <div key={key} className="line my-2"><span>{key}</span><b>{value ?? "Unscored"}</b></div>)}
              <p>Skills 45% · Role and background 30% · Experience 15% · Education 10%. Unscored criteria are excluded.</p>
              {c.preferred.length > 0 && <p>Preferred skills count half as much as required skills. Preferred skills include {c.preferred.join(", ")}.</p>}
              <h3>Simulated interest</h3>
              <p>{Object.entries(c.signals).map(([k,v])=>k+" "+v).join(" · ")}</p>
              <p>Round weights are 40%, 30% and 30%. Unknown details count as 50. A decline sets simulated interest to zero.</p>
            </details>
          </>}
          <h3>Resume evidence</h3>
          {c.yes.map((s) => (
            <div key={s} className="item">
              <b>{s}</b>
              <p>{c.evidence[s]}</p>
            </div>
          ))}
          {!c.yes.length && <p>No direct mentions found.</p>}
          <h3>Skills to verify</h3>
          {c.no.length ? <Tags items={c.no} /> : <p>No unmatched terms.</p>}
          {ai && (
            <>
              <h3>Groq review</h3>
              <p>{ai.summary}</p>
              <Tags items={ai.skills} />
            </>
          )}
          {!blind && (
            <div className="item">
              {config.groq ? (
                <button onClick={generate}>
                  {ai ? "Refresh" : "Generate"} Groq review and questions
                </button>
              ) : (
                <p>
                  Open Interview to build a guide with the local MiniLM model.
                </p>
              )}
            </div>
          )}
        </>
      )}
      {tab === "Conversation" && (
        <>
          <h3>Simulated conversation</h3>
          <p>3 questions · 3 replies · No messages sent</p>
          <p>{c.demo ? "Fictional answers based on this sample profile." : "These are hypothetical replies. Confirm preferences with the candidate."}</p>
          {messages.length === 6 ? <>
            <div className="item">
              <b>Simulated interest · {c.interest}/100</b>
              <p>{rounds.map((key,i)=>c.signals[key]+" × "+weights[i]+"%").join(" + ")} = {c.interest}</p>
              <small>{c.notice === "Declined" ? "Declined · No further outreach suggested." : "Unknown details get 50 points. Confirm pay, location and dates directly."}</small>
            </div>
            {rounds.map((key,i)=><section key={key}>
              <h3>{i+1}. {key}</h3>
              <small>{c.signals[key]}/100 · {weights[i]}% of interest</small>
              <div className="bubble"><small>Recruiter</small><div>{messages[2*i]}</div></div>
              <div className="bubble reply"><small>Candidate · simulated</small><div>{messages[2*i+1]}</div></div>
            </section>)}
          </> : <p>Reload the job to get the latest conversation.</p>}
          {ai?.messages?.length === 6 && <details><summary>Alternative Groq draft · unscored</summary>
            {ai.messages.map((m,i)=><p key={i}><b>{i%2 ? "Candidate · simulated" : "Recruiter"}</b> — {m}</p>)}</details>}
          <h3>Email draft</h3>
          <p>
            {c.demo
              ? "Sending is disabled for samples."
              : c.email ? "Review before sending to " + c.email + ". Check your inbox for real replies." : "No email address found. Copy your draft instead."}
          </p>
          <label>
            Subject
            <input value={subject} onChange={(e) => S(e.target.value)} />
          </label>
          <label>
            Message
            <textarea
              rows="10"
              value={draft}
              onChange={(e) => D(e.target.value)}
            />
          </label>
          <div className="buttons">
            <button
              onClick={() => download("draft.txt", subject + "\n\n" + draft)}
            >
              Save draft
            </button>
            <button
              disabled={c.demo || !c.email || !draft.trim() || !subject.trim()}
              onClick={send}
            >
              {config.mail ? "Approve & send" : "Open mail app"}
            </button>
          </div>
        </>
      )}
      {tab === "Interview" && <>
        <h3>Interview workspace</h3>
        <p>{c.meeting?date(c.meeting)+" · 30 min":"No interview scheduled"}</p>
        {!blind&&<>
          <div className="buttons">
            <button className="primary" onClick={()=>openDesk("Questions")}>Open interview</button>
            <button onClick={()=>openDesk("Schedule")}>Schedule interview</button>
            <button onClick={()=>openDesk("Feedback")}>Feedback &amp; PDF</button>
          </div>
          <p>Resume, 13 questions and saved responses. Interview feedback stays separate from candidate scores.</p>
          {desk&&<InterviewDesk {...{c,job,config,action,load}} initialTab={desk} close={()=>openDesk(null)}/>}
        </>}
        {blind&&<p>Turn off blind review to record answers or schedule an interview.</p>}
        <h3>{guide?"MiniLM interview guide":ai?"Groq questions":"Suggested questions"}</h3>
        <div className="buttons">
          <button onClick={()=>task(async()=>setGuide((await action(path+"questions","GET")).questions))}>Build interview guide</button>
          {config.groq&&!blind&&<button onClick={()=>{setGuide(null);generate()}}>Generate with Groq</button>}
          <button onClick={()=>download("interview-guide.txt",[job.title,c.name,...(guide||ai?.questions||c.questions)].join("\n\n"))}>Download questions</button>
        </div>
        {(guide||ai?.questions||c.questions).map((q,i)=><p key={i}>{i+1}. {q}</p>)}
      </>}
      {tab === "Resume" && (
        <>
          <pre>{c.resume}</pre>
          <button onClick={() => download("resume.txt", c.resume)}>
            Download text
          </button>
        </>
      )}
      <button className="bare danger mt-6" onClick={() => remove(c)}>
        <Trash2 />
        Remove from job
      </button>
    </section>
  );
}
createRoot(document.getElementById("root")).render(<Shell />);
