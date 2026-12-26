import { readFile } from "node:fs/promises";
import {
  expect,
  expectAccessible,
  openStory,
  storyArgCalls,
  test,
  updateStoryArgs,
} from "@fundusstack/module-sdk/playwright";

/** The id of a story of `LoginScreen.stories.tsx`. */
const story = (name: string) => `screens-loginscreen--${name}`;

const ENTRA = { type: "oidc", id: "entra", label: "Microsoft Entra ID" };
const PAST = "2000-01-01T00:00:00Z";
const codeStep = (resendAvailableAt: string | null) => ({
  kind: "email-code",
  email: "ada@example.com",
  resendAvailableAt,
});
const OTPAUTH_URI = "otpauth://totp/Fundus:ada?secret=JBSWY3DPEHPK3PXP&issuer=Fundus";
/** The recovery codes of the story `RecoveryCodes`. */
const RECOVERY_CODES = [
  "7KQ2M-XPA9D",
  "R4TZW-HN8CE",
  "B6VJ3-LQ2YF",
  "M9PXD-T5KRA",
  "W2HCN-8EVJQ",
  "Z3QLA-6YDPM",
  "C8RTF-K4WNB",
  "J5MXE-P7HZT",
  "N2DKV-Q9CLA",
  "F6YBW-R3MXJ",
];

test.describe("LoginScreen: email", () => {
  test("starts SSO with the method of its button", async ({ page }) => {
    await openStory(page, story("sso-and-email-code"));
    await page.getByRole("button", { name: "Continue with Microsoft Entra ID" }).click();
    expect(await storyArgCalls(page, "onSsoSignIn")).toEqual([[ENTRA]]);
  });

  test("submits the email address, trimmed", async ({ page }) => {
    await openStory(page, story("sso-and-email-code"));
    const submit = page.getByRole("button", { name: "Continue with email" });
    await expect(submit).toBeDisabled();
    await page.getByLabel("Email").fill(" ada@example.com ");
    await submit.click();
    expect(await storyArgCalls(page, "onEmailSubmit")).toEqual([["ada@example.com"]]);
  });

  test("has no email form for SSO-only hosts and no password field at all", async ({ page }) => {
    await openStory(page, story("sso-only"));
    await expect(page.getByRole("button", { name: "Continue with Microsoft Entra ID" })).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveCount(0);
    await expect(page.locator("input[type=password]")).toHaveCount(0);
  });

  test("hides the code form behind the emergency entry when SSO is enforced", async ({ page }) => {
    await openStory(page, story("sso-enforced"));
    await expect(page.getByLabel("Email")).toHaveCount(0);
    await page.getByRole("button", { name: "Sign in with an emergency account" }).click();
    await expect(page.getByLabel("Email")).toBeFocused();
  });

  test("shows the code form at once when only an emergency account may sign in", async ({ page }) => {
    await openStory(page, story("break-glass-only"));
    await expect(page.getByLabel("Email")).toBeVisible();
  });
});

test.describe("LoginScreen: email code", () => {
  test("does not say whether the address exists", async ({ page }) => {
    await openStory(page, story("email-code"));
    await expect(
      page.getByText("If ada@example.com can sign in here, we have sent it a 6-digit code."),
    ).toBeVisible();
  });

  test("accepts exactly six digits as a one-time code", async ({ page }) => {
    await openStory(page, story("email-code"));
    const input = page.getByLabel("Code from the email");
    await expect(input).toHaveAttribute("inputmode", "numeric");
    await expect(input).toHaveAttribute("autocomplete", "one-time-code");
    await expect(input).not.toHaveAttribute("maxlength");
    const verify = page.getByRole("button", { name: "Verify" });
    await input.fill("12a45");
    await expect(input).toHaveValue("1245");
    await expect(verify).toBeDisabled();
    await input.fill("123 4567");
    await expect(input).toHaveValue("123456");
    await verify.click();
    expect(await storyArgCalls(page, "onEmailCodeSubmit")).toEqual([["123456"]]);
  });

  test("sends a new code when it is available", async ({ page }) => {
    await openStory(page, story("email-code"));
    await page.getByRole("button", { name: "Send a new code" }).click();
    expect(await storyArgCalls(page, "onResendCode")).toEqual([[]]);
  });

  test("keeps the code until the host confirms a new one", async ({ page }) => {
    await openStory(page, story("email-code"));
    const input = page.getByLabel("Code from the email");
    await input.fill("123456");
    await page.getByRole("button", { name: "Send a new code" }).click();
    await expect(input).toHaveValue("123456");
    await updateStoryArgs(page, { step: codeStep("2001-01-01T00:00:00Z") });
    await expect(input).toHaveValue("");
  });

  test("keeps the resend off for an unreadable timestamp", async ({ page }) => {
    await openStory(page, story("email-code-resend-unreadable"));
    await expect(page.getByRole("button", { name: "Send a new code" })).toBeDisabled();
  });

  test("does not submit while the submit is rate-limited", async ({ page }) => {
    await openStory(page, story("email-code-submit-rate-limited"));
    const input = page.getByLabel("Code from the email");
    await input.fill("123456");
    await input.press("Enter");
    expect(await storyArgCalls(page, "onEmailCodeSubmit")).toEqual([]);
  });

  test("turns off only the resend after a rate limit of the resend", async ({ page }) => {
    await openStory(page, story("email-code-resend-rate-limited"));
    await page.getByLabel("Code from the email").fill("123456");
    await expect(page.getByRole("button", { name: "Verify" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Send a new code" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Use another address" })).toBeEnabled();
  });

  test("counts down the resend, enables and announces it afterwards", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-12-02T10:00:00Z") });
    await openStory(page, story("email-code-cooling-down"));
    await expect(page.getByRole("button", { name: "Send a new code in 45 s" })).toBeDisabled();
    await page.clock.runFor(45_000);
    await expect(page.getByRole("button", { name: "Send a new code" })).toBeEnabled();
    await expect(page.getByText("You can send a new code now.")).toBeAttached();
  });

  test("says after a minute what to do when no email came", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-12-02T10:00:00Z") });
    await openStory(page, story("email-code"));
    const note = page.getByText(
      "No email? Try again later, or use a browser you have signed in with before.",
    );
    await page.clock.runFor(59_000);
    await expect(note).toBeHidden();
    await page.clock.runFor(1_000);
    await expect(note).toBeVisible();
  });

  test("enables the resend even if its time passed before the first tick", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-12-02T10:00:00Z") });
    await openStory(page, story("email-code"));
    const now = await page.evaluate(() => Date.now());
    await updateStoryArgs(page, { step: codeStep(new Date(now + 500).toISOString()) });
    await expect(page.getByRole("button", { name: /^Send a new code in/u })).toBeDisabled();
    // The clock jumps past the time before the countdown's next tick, as after a suspended laptop.
    await page.clock.setSystemTime(new Date(now + 2000));
    await page.clock.runFor(1000);
    await expect(page.getByRole("button", { name: "Send a new code" })).toBeEnabled();
  });

  test("disables the resend for good once none is left", async ({ page }) => {
    await openStory(page, story("email-code-resend-exhausted"));
    await expect(page.getByRole("button", { name: "Send a new code" })).toBeDisabled();
    await expect(page.getByText(/No more codes can be sent/u)).toBeVisible();
  });

  test("shows the error and the attempts left after a wrong code", async ({ page }) => {
    await openStory(page, story("email-code-wrong"));
    await expect(page.getByRole("alert")).toContainText("This code is not correct.");
    await expect(page.getByText("3 attempts left")).toBeVisible();
  });

  test("restarts with another address", async ({ page }) => {
    await openStory(page, story("email-code"));
    await page.getByRole("button", { name: "Use another address" }).click();
    expect(await storyArgCalls(page, "onRestart")).toEqual([[]]);
  });

  test("moves focus to the code field when the step changes", async ({ page }) => {
    await openStory(page, story("sso-and-email-code"));
    await updateStoryArgs(page, { step: codeStep(PAST) });
    await expect(page.getByLabel("Code from the email")).toBeFocused();
  });

  test("moves focus once the new step is no longer pending", async ({ page }) => {
    await openStory(page, story("email-code"));
    await updateStoryArgs(page, { step: { kind: "mfa" }, isPending: true });
    await updateStoryArgs(page, { isPending: false });
    await expect(page.getByLabel("Authenticator code")).toBeFocused();
  });
});

test.describe("LoginScreen: MFA", () => {
  test("submits an authenticator code", async ({ page }) => {
    await openStory(page, story("mfa"));
    await page.getByLabel("Authenticator code").fill("654321");
    await page.getByRole("button", { name: "Verify" }).click();
    expect(await storyArgCalls(page, "onMfaSubmit")).toEqual([[{ code: "654321" }]]);
  });

  for (const pasted of ["7KQ2M-XPA3D", "7kq2m-Xpa3d", "7kq2mxpa3d"])
    test(`submits the pasted recovery code ${pasted} as entered, accessibly`, async ({ page }) => {
      await openStory(page, story("mfa"));
      await page.getByRole("button", { name: "Use a recovery code instead" }).click();
      const input = page.getByLabel("Recovery code");
      await expect(input).toBeFocused();
      await expect(input).not.toHaveAttribute("inputmode");
      await expectAccessible(page);
      await input.fill(` ${pasted} `);
      await page.getByRole("button", { name: "Verify" }).click();
      expect(await storyArgCalls(page, "onMfaSubmit")).toEqual([[{ recoveryCode: pasted }]]);
    });

  test("asks for the app's name before enrolling", async ({ page }) => {
    await openStory(page, story("mfa-enrollment-name"));
    await expect(page.getByRole("img")).toHaveCount(0);
    await page.getByLabel("Name of the app").fill("Phone");
    await page.getByRole("button", { name: "Continue" }).click();
    expect(await storyArgCalls(page, "onMfaEnroll")).toEqual([["Phone"]]);
  });

  test("shows the QR code and key once the URI arrived and confirms with a code", async ({ page }) => {
    await openStory(page, story("mfa-enrollment-name"));
    await updateStoryArgs(page, { step: { kind: "mfa-enrollment", otpauthUri: OTPAUTH_URI } });
    await expect(page.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
    await expect(page.getByLabel("Authenticator code")).toBeFocused();
    await expect(page.getByText("JBSW Y3DP EHPK 3PXP")).toBeVisible();
    await page.getByLabel("Authenticator code").fill("111222");
    await page.getByRole("button", { name: "Verify" }).click();
    expect(await storyArgCalls(page, "onMfaSubmit")).toEqual([[{ code: "111222" }]]);
  });
});

test.describe("LoginScreen: recovery codes", () => {
  test("continues only after the user confirmed saving the codes", async ({ page }) => {
    await openStory(page, story("recovery-codes"));
    await expect(page.getByRole("list", { name: "Recovery codes" })).toHaveText(RECOVERY_CODES.join(""));
    await expect(page.getByRole("button", { name: "Use another address" })).toHaveCount(0);
    const next = page.getByRole("button", { name: "Continue" });
    await expect(next).toBeDisabled();
    await page.getByRole("checkbox", { name: "I have saved these codes" }).click();
    await next.click();
    expect(await storyArgCalls(page, "onRecoveryCodesSaved")).toEqual([[]]);
  });

  test("downloads the codes as a text file", async ({ page }) => {
    await openStory(page, story("recovery-codes"));
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download" }).click();
    expect(await readFile(await (await download).path(), "utf8")).toBe(`${RECOVERY_CODES.join("\n")}\n`);
  });

  test("copies the codes", async ({ context, page }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openStory(page, story("recovery-codes"));
    await page.getByRole("button", { name: "Copy codes" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${RECOVERY_CODES.join("\n")}\n`);
  });

  test("says so when the clipboard is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      Clipboard.prototype.writeText = () => Promise.reject(new Error("denied"));
    });
    await openStory(page, story("recovery-codes"));
    await page.getByRole("button", { name: "Copy codes" }).click();
    await expect(page.getByText("Could not copy. Select the text and copy it yourself.")).toBeVisible();
  });

  test("focuses the codes after the enrolment", async ({ page }) => {
    await openStory(page, story("mfa-enrollment-name"));
    await updateStoryArgs(page, { step: { kind: "recovery-codes", recoveryCodes: ["AAAAA-BBBBB"] } });
    await expect(page.getByRole("list", { name: "Recovery codes" })).toBeFocused();
  });

  test("never writes the codes to browser storage", async ({ page }) => {
    await openStory(page, story("recovery-codes"));
    await page.getByRole("checkbox", { name: "I have saved these codes" }).click();
    const stored = await page.evaluate(() =>
      [localStorage, sessionStorage].flatMap((storage) =>
        Object.keys(storage).map((key) => `${key}=${storage.getItem(key) ?? ""}`),
      ),
    );
    expect(stored.filter((entry) => RECOVERY_CODES.some((code) => entry.includes(code)))).toEqual([]);
  });
});
