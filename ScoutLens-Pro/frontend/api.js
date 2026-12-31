import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_API_URL || "";
let cloud;
export async function currentRecruiter() {
  if (!cloud) return null;
  const { data, error } = await cloud.auth.getSession();
  if (error) throw error;
  return data.session?.user;
}
export async function authSettings(config) {
  const res = await fetch(config.supabase + "/auth/v1/settings", {
    headers: { apikey: config.key },
  });
  if (!res.ok) throw new Error("Unable to read login settings");
  return res.json();
}
export async function googleLogin() {
  const {error} = await cloud.auth.signInWithOAuth({
    provider: "google", options: {redirectTo: location.origin + "/"}
  });
  if (error) throw error;
}
export function observeAccount(onChange) {
  if (!cloud) return () => {};
  const {data} = cloud.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || event === "SIGNED_IN") onChange(session?.user?.id);
  });
  return () => data.subscription.unsubscribe();
}
export async function api(path, method = "GET", data) {
  const token = cloud
    ? (await cloud.auth.getSession()).data.session?.access_token
    : sessionStorage.getItem("session");
  const form = data instanceof FormData;
  const request = () => fetch(url + "/api/" + path, {
    method,
    headers: {
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(!form && data ? { "Content-Type": "application/json" } : {}),
    },
    body: form ? data : JSON.stringify(data),
  });
  // A cold start can interrupt the initial read. Never replay edits or uploads.
  const canRetry = (method === "GET" && ["jobs", "config"].includes(path)) ||
    (method === "POST" && /^jobs\/[a-f0-9]+\/review$/.test(path));
  let response;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      response = await request();
      if (!canRetry || attempt || ![500, 502, 503, 504].includes(response.status)) break;
    } catch (error) {
      if (!canRetry || attempt) throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 950));
  }
  if (response.status === 401 && path !== "auth/login")
    window.dispatchEvent(new Event("expired"));
  const r = await response.json().catch(() => null);
  if (response.ok && r === null) throw new Error("The server returned an incomplete response. Try again.");
  if (!response.ok)
    throw Error(
      Array.isArray(r?.detail)
        ? r.detail[0].msg
        : r?.detail || "Request failed. Check your server connection.",
    );
  return r;
}
export async function init() {
  const config = await api("config");
  if (config.supabase) {
    const hash = new URLSearchParams(location.hash.slice(1));
    cloud = createClient(config.supabase, config.key);
    const { data } = await cloud.auth.getSession();
    config.recovery = hash.get("type") === "recovery" && !!hash.get("access_token") &&
      hash.get("access_token") === data.session?.access_token;
    config.expiredLink = hash.has("error") || (hash.get("type") === "recovery" && !config.recovery);
    if (config.expiredLink) history.replaceState(null, "", location.pathname);
    return [config, !!data.session && !config.recovery && !config.expiredLink];
  }
  return [config, !!sessionStorage.getItem("session")];
}
export async function requestReset(email) {
  const { error } = await cloud.auth.resetPasswordForEmail(email, {
    redirectTo: location.origin + "/",
  });
  if (error) throw error;
}
export async function changePassword(password) {
  const { error } = await cloud.auth.updateUser({ password });
  if (error) throw error;
}
export async function login(email, password, signup) {
  if (cloud) {
    const { data, error } = await cloud.auth[
      signup ? "signUp" : "signInWithPassword"
    ]({ email, password });
    if (error) throw error;
    if (!data.session)
      throw Error("Check your email to confirm your account, then sign in.");
  } else
    sessionStorage.setItem(
      "session",
      (
        await api("auth/" + (signup ? "signup" : "login"), "POST", {
          email,
          password,
        })
      ).token,
    );
}
export async function logout() {
  if (cloud) {
    const {error} = await cloud.auth.signOut({scope:"local"});
    if (error) throw error;
  }
  else {
    await api("logout", "POST");
    sessionStorage.removeItem("session");
  }
}
export function download(name, text, type = "text/plain") {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}
export function csv(rows) {
  const escape = (v) =>
    '"' +
    String(v ?? "")
      .replace(/^(\s*[=+@-])/, "'$1")
      .replaceAll('"', '""') +
    '"';
  download(
    "candidates.csv",
    [
      [
        "Candidate",
        "Stage",
        "Ranking score",
        "Match",
        "Simulated interest",
        "Combined",
        "Keywords",
        "Semantic",
        "Found",
        "Missing",
        "Interview",
        "Answers recorded",
        "Interview complete",
        "Recruiter decision",
      ],
      ...rows.map((c) => [
        c.name,
        c.stage,
        c.score,
        c.match,
        c.interest,
        c.combined,
        c.coverage,
        c.semantic,
        c.yes.join(", "),
        c.no.join(", "),
        c.meeting,
        c.interview?.answered,
        c.interview ? (c.interview.complete ? "Yes":"No") : "",
        c.interview?.decision,
      ]),
    ]
      .map((row) => row.map(escape).join(","))
      .join("\r\n"),
    "text/csv",
  );
}
export function calendar(c, title) {
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const start = new Date(c.meeting);
  const label = (title + " / " + c.name).replace(/[\r\n,;\\]/g, " ");
  download(
    "interview.ics",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ScoutLens//Recruiting//EN",
      "BEGIN:VEVENT",
      "UID:" + c.id + "@scoutlens",
      "DTSTAMP:" + stamp(new Date()),
      "DTSTART:" + stamp(start),
      "DTEND:" + stamp(new Date(+start + 1800000)),
      "SUMMARY:Interview " + label,
      ...(c.link ? ["URL:" + c.link.replace(/[\r\n]/g,"")] : []),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:-PT15M",
      "DESCRIPTION:Interview reminder",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    "text/calendar",
  );
}
