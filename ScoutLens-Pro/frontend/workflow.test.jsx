// @vitest-environment jsdom
import { test, expect, vi } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
test("recruiter onboarding, job, shortlist, comparison, blind mode and three-message exchange", async () => {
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
  expect(document.querySelectorAll(".bubble").length).toBe(3);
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
  await click("Sign out");
  await screen.findByText("Recruiter sign in");
}, 40000);
