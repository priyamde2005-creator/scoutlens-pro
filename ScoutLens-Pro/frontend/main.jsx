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
  EyeOff,
  ArrowUpRight,
  BookOpen,
  Columns2,
  Trash2,
  ChevronDown,
  ArrowLeft,
} from "lucide-react";
import { requestReset, changePassword, api, init, login, logout, download, csv, calendar } from "./api";
import { jobs as samples, job as template } from "./jobs";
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
    ScoutLens
  </div>
);
function Auth({ ready, config }) {
  const [mode, setMode] = useState(config.recovery ? "reset" : "login");
  const [email, setEmail] = useState("");
  const [err, error] = useState(config.expiredLink ? "This link is invalid or expired. Request a new link." : "");
  const [busy, work] = useState(false);
  const [notice, notify] = useState("");
  const signup = mode === "signup", forgot = mode === "forgot", reset = mode === "reset";
  const title = { login: "Recruiter sign in", signup: "Create your account", forgot: "Forgot password?", reset: "Choose a new password" };
  const description = {
    login: "Sign in to review your candidates and interviews.",
    signup: "Start a private hiring workspace. Use an email you own. Email verification is currently off.",
    forgot: "Reset emails are currently available only to Supabase project team members. Other recruiters can contact the site owner for help.",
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
        notify("If your account is eligible, check your inbox for a reset link.");
      } else if (reset) {
        if (password !== f.get("confirm")) throw new Error("Passwords do not match.");
        await changePassword(password);
        config.recovery = false;
        ready(true);
      } else {
        await login(email.trim(), password, signup);
        ready(true);
      }
    } catch (x) {
      error(forgot && /not authorized/i.test(x.message) ? "Reset emails are limited to project team members." : x.message);
    } finally {
      work(false);
    }
  }
  return (
    <div className="auth">
      <div>
        {brand}
        <form key={mode} onSubmit={submit}>
          <h1>{title[mode]}</h1>
          <p>{description[mode]}</p>
          {!reset && <label>Work email
            <input required type="email" name="email" autoComplete="email" value={email}
              onChange={e => setEmail(e.target.value)} />
          </label>}
          {!forgot && <label>{reset ? "New password" : "Password"}
            <input name="password" type="password" required
              minLength={signup || reset ? 10 : 1} maxLength={160}
              placeholder={signup || reset ? "At least 10 characters" : "Enter your password"}
              autoComplete={signup || reset ? "new-password" : "current-password"} />
          </label>}
          {reset && <label>Confirm password
            <input name="confirm" required type="password" autoComplete="new-password" />
          </label>}
          {err && <p role="alert">{err}</p>}
          {notice && <p role="status">{notice}</p>}
          <button className="primary w-full" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : forgot ? "Send reset link" : reset ? "Save password" : "Sign in"} <ArrowUpRight />
          </button>
        </form>
        {mode === "login" && config.supabase &&
          <button disabled={busy} className="bare mx-auto" onClick={() => switchTo("forgot")}>Forgot password?</button>}
        {!reset && <button disabled={busy} className="bare mx-auto" onClick={() => switchTo(mode === "login" ? "signup" : "login")}>
          {mode === "login" ? "New to ScoutLens? Create an account" : "Back to sign in"}
        </button>}
      </div>
    </div>
  );
}
function Shell() {
  const [config, set] = useState(null),
    [ready, sign] = useState(false),
    [err, error] = useState("");
  const [light, toggle] = useState(localStorage.theme === "light");
  useEffect(() => {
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
      {!config ? (
        <div className="empty">{err || "Opening workspace…"}</div>
      ) : ready ? (
        <Workspace
          config={config}
          exit={async () => {
            await logout();
            sign(false);
          }}
          theme={() => {
            localStorage.theme = light ? "dark" : "light";
            toggle(!light);
          }}
          light={light}
        />
      ) : (
        <Auth ready={sign} config={config} />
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
    [semantic, S] = useState(false),
    [demos, D] = useState([]),
    [busy, W] = useState(true),
    [message, N] = useState(""),
    [err, E] = useState("");
  const [answer, answerWith] = useState(null);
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
  async function load(next = id, q = search, mask = blind, sem = semantic) {
    const all = await api("jobs");
    const key = all.some((x) => x.id === next) ? next : all[0]?.id;
    const r = key
      ? await api("jobs/" + key + "/review", "POST", {
          query: q,
          blind: mask,
          semantic: sem,
        })
      : null;
    J(all);
    I(key || "");
    R(r);
    Q(q);
    B(mask);
    S(sem);
  }
  useEffect(() => {
    task(() => load());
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
      {busy && <div className="note">Working…</div>}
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
        <small>Open jobs</small>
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
        {!job && !busy && (
          <div className="first">
            <small>Recruiter workspace</small>
            <h1>What role are you hiring for?</h1>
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
                      confirm(
                        "Delete this job, all resumes, interviews and notes?",
                      )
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
                    M("Ask ScoutLens");
                  }}
                >
                  <Search />
                  Ask ScoutLens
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
              <Reports people={people} result={result} search={search} />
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
                      <button onClick={() => calendar(c, job.title)}>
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
                      value={semantic ? "semantic" : "hybrid"}
                      aria-label="Rank by"
                      onChange={() =>
                        task(() => load(id, search, blind, !semantic))
                      }
                    >
                      <option value="hybrid">Skills + meaning</option>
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
                            <th>Match</th>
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
                      key={chosen.id + search}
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
                        semantic,
                      }}
                      close={() => C("")}
                    />
                  )}
                </div>
              </>
            )}
            {view === "Interviews" && chosen && (
              <Detail
                key={chosen.id}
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
                  semantic,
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
          accept=".pdf,.docx,.txt,.csv"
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
            {modal === "Ask ScoutLens" && (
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
                  onClick={() => upload.current.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    files(e.dataTransfer.files);
                  }}
                >
                  <Upload />
                  Choose files or drop them here
                </button>
                <p>
                  PDF, DOCX, TXT or CSV · 5 MB each · 100 per job. Use
                  text-based PDFs up to 25 pages. CSV needs name and skills or
                  resume.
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
function Reports({ people, result, search }) {
  const u = result.usage;
  return (
    <div className="reports">
      <section>
        <h2>Hiring pipeline</h2>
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
  semantic,
}) {
  const [tab, T] = useState("Match"),
    [ai, A] = useState(null),
    [notes, N] = useState(c.notes),
    [when, W] = useState(local(c.meeting)),
    [subject, S] = useState(job.title + " opportunity");
  const initial =
    "Hi " +
    c.name.split(" ")[0] +
    ", I’m recruiting for a " +
    job.title +
    " position. Would you be open to a short call about the role?";
  const [draft, D] = useState(initial);
  const messages = ai?.messages || [
    initial,
    c.available
      ? "Could you share more about the team and the interview process?" +
        (c.availability ? " My availability is " + c.availability + "." : "")
      : "Thanks for reaching out. I’m not considering a move right now.",
    c.available
      ? "Of course. Let’s start with a short call about the team’s work and your experience with " +
        (c.yes[0] || "similar roles") +
        ". What time suits you?"
      : "Thanks for letting me know. I’ll close the conversation here.",
  ];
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
              ["Match", c.score],
              ["Skills", c.coverage],
              ["Meaning", c.semantic],
            ].map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <h2>{v == null ? "—" : v + "%"}</h2>
              </div>
            ))}
          </div>
          <p>
            {semantic || c.coverage == null
              ? "Ranked by MiniLM similarity."
              : "65% skill coverage and 35% MiniLM similarity."}{" "}
            A score is not a probability of success.
          </p>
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
                  Local model active. Configure Groq for a written review and
                  custom questions.
                </p>
              )}
            </div>
          )}
        </>
      )}
      {tab === "Conversation" && (
        <>
          <p>Three simulated messages · Neither sent nor received</p>
          {messages.map((m, i) => (
            <div className={"bubble " + (i === 1 ? "reply" : "")} key={i}>
              <small>{i === 1 ? "Candidate · simulated" : "Recruiter"}</small>
              <div>{m}</div>
            </div>
          ))}
          <h3>Email draft</h3>
          <p>
            {c.demo
              ? "Sending is disabled for samples."
              : c.email || "No email address found. Copy your draft instead."}
          </p>
          <label>
            Subject
            <input value={subject} onChange={(e) => S(e.target.value)} />
          </label>
          <label>
            Message
            <textarea
              rows="5"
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
      {tab === "Interview" && (
        <>
          <h3>{ai ? "Groq" : "Suggested"} questions</h3>
          {(ai?.questions || c.questions).map((q, i) => (
            <p key={i}>
              {i + 1}. {q}
            </p>
          ))}
          <label>
            Interview · 30 min ·{" "}
            {Intl.DateTimeFormat().resolvedOptions().timeZone}
            <input
              type="datetime-local"
              value={when}
              onChange={(e) => W(e.target.value)}
            />
          </label>
          <div className="buttons">
            <button
              className="primary"
              disabled={!when}
              onClick={() =>
                update(c, {
                  meeting: new Date(when).toISOString(),
                  stage: "Interview",
                })
              }
            >
              Save interview
            </button>
            {c.meeting && (
              <>
                <button onClick={() => calendar(c, job.title)}>
                  Download .ics
                </button>
                <button
                  onClick={() => {
                    W("");
                    update(c, { meeting: "" });
                  }}
                >
                  Unschedule
                </button>
              </>
            )}
          </div>
          <p>
            {c.meeting ? date(c.meeting) + " · " : ""}No invite is sent
            automatically.
          </p>
          {!blind && (
            <>
              <label>
                Private notes
                <textarea
                  rows="4"
                  maxLength={3000}
                  value={notes}
                  onChange={(e) => N(e.target.value)}
                />
              </label>
              <button
                disabled={notes === c.notes}
                onClick={() => update(c, { notes })}
              >
                Save notes
              </button>
            </>
          )}
        </>
      )}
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
