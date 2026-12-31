// @vitest-environment jsdom
import { test, expect, vi } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
test("recruiter onboarding, job, shortlist, comparison, blind mode and three conversation rounds", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  const actual = global.fetch;
  global.fetch = (path, opts) => actual("http://127.0.0.1:8197" + path, opts);
  await import("./main.jsx");
  const click = async (pattern) =>
    fireEvent.click(await screen.findByText(pattern, {}, { timeout: 12000 }));
  await click(/New to ScoutLens/);
  fireEvent.change(screen.getByLabelText("Work email"), {
    target: { value: "test" + Date.now() + "@example.org" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "mock-password-2027" },
  });
  await click("Create account");
  await click("Data Analyst");
  await click("Meera Krishnan");
  await click("Conversation");
  expect(document.querySelectorAll(".bubble").length).toBe(6);
  expect(document.querySelectorAll(".bubble.reply").length).toBe(3);
  expect(screen.getByText(/3 questions · 3 replies/)).toBeTruthy();
  expect(screen.getByLabelText("Message").value).toContain("3. When could you start");
  expect(screen.getByText(/Open mail app|Approve & send/).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button",{name:"Interview"}));
  await click("Open interview");
  await click("Start timer");
  await click("Pause");
  fireEvent.change(screen.getByLabelText("Candidate answer"),{target:{value:"I fixed slow SQL queries using a database index"}});
  await click("Suggest follow-up");
  await screen.findByText(/query plan/);
  await click("Next question");
  await click("Feedback");
  fireEvent.change(screen.getByLabelText("Private notes"),{target:{value:"Discuss tests"}});
  await click("Save and summarize answers");
  await screen.findByText(/Q1 · I fixed/);
  await click("Schedule");
  fireEvent.change(screen.getByLabelText(/Start · 30 minutes/),{target:{value:"2027-05-04T10:30"}});
  await click("Save interview");
  await click("Preview invitation");
  expect(screen.getByText("Open invitation in mail app").disabled).toBe(true);
  await waitFor(()=>expect(screen.getByText("Save & close").disabled).toBe(false));
  await click("Save & close");
  await waitFor(()=>expect(screen.queryByText("Save progress")).toBeNull(), {timeout:6000});
  await click("Open interview");
  await screen.findByLabelText("Question number");
  expect(screen.getByLabelText("Question number").value).toBe("1");
  await click("Previous");
  expect(screen.getByLabelText("Candidate answer").value).toContain("SQL");
  await waitFor(()=>expect(screen.getByText("Save & close").disabled).toBe(false));
  await click("Save & close");
  await waitFor(()=>expect(screen.queryByText("Save progress")).toBeNull(), {timeout:6000});
  fireEvent.click(screen.getByLabelText("Save Meera Krishnan"));
  await waitFor(() =>
    expect(
      screen.getByLabelText("Save Meera Krishnan").getAttribute("aria-pressed"),
    ).toBe("true"),
  );
  await click("Compare 1");
  expect(screen.getByText("Compare shortlist")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Close"));
  fireEvent.click(screen.getByLabelText("Blind review"));
  await waitFor(() => expect(screen.queryByText("Meera Krishnan")).toBeNull());
  await click("Reports");
  expect(screen.getByText("Ranking performance")).toBeTruthy();
  expect(screen.getByText("Interview reports")).toBeTruthy();
  expect(screen.queryByText("1 / 13")).toBeNull();
  fireEvent.click(screen.getByLabelText("Blind review"));
  await screen.findByText("1 / 13");
  expect(screen.getByLabelText("Download PDF for Meera Krishnan")).toBeTruthy();
  await click("Review");
  await screen.findByDisplayValue("Discuss tests");
  await click("Mark complete");
  await screen.findByText("Reopen interview");
  await waitFor(()=>expect(screen.getByLabelText("Close interview").disabled).toBe(false));
  fireEvent.click(screen.getByLabelText("Close interview"));
  expect(screen.getAllByText("Completed").length).toBeGreaterThan(1);
  await click("Sign out");
  await screen.findByText("Recruiter sign in");
}, 40000);
