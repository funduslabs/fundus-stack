import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { chooseRowAction } from "./support/chooseRowAction.ts";

/** The sign-in of the stories (`test/fixtures/authPageHandlers.ts`). */
const SIGN_IN_ID = "01900000-0005-7737-846f-727900000000";
const SIGN_INS = "/api/platform/v1/auth/sign-ins";

/** A request the screens sent to the platform's `/auth` API. */
interface SentRequest {
  readonly method: string;
  readonly path: string;
  readonly idempotencyKey: string | undefined;
  readonly body: unknown;
}

/** Records every request to `/api/platform/v1/auth/` from now on. */
function recordAuthRequests(page: Page): SentRequest[] {
  const sent: SentRequest[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (!pathname.startsWith("/api/platform/v1/auth/")) return;
    sent.push({
      method: request.method(),
      path: pathname,
      idempotencyKey: request.headers()["idempotency-key"],
      body: request.postData() === null ? undefined : request.postDataJSON(),
    });
  });
  return sent;
}

/** Where the screen left for so far (`storyLeaves` of `test/fixtures/RouteStory.tsx`). */
function leaves(page: Page): Promise<unknown> {
  return page.evaluate(() => Reflect.get(window, "storyLeaves") ?? []);
}

/** The sign-in in progress this history entry keeps for a reload. */
function savedSignIn(page: Page): Promise<unknown> {
  return page.evaluate(() => (history.state as { fundusSignIn?: unknown } | null)?.fundusSignIn);
}

/** What the module tests use of Storybook's preview to render a story again. */
interface IPreviewChannel {
  readonly storyRenders: readonly { readonly id: string }[];
  readonly channel: {
    on(event: string, listener: () => void): void;
    off(event: string, listener: () => void): void;
    emit(event: string, payload: unknown): void;
  };
}

/**
 * Builds the open screen anew in the same history entry, as a reload of the page does. A real reload cannot
 * show it here: Storybook empties `history.state` when its preview starts.
 */
async function reloadScreen(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const preview = Reflect.get(window, "__STORYBOOK_PREVIEW__") as IPreviewChannel;
        const storyId = preview.storyRenders.at(-1)?.id;
        const rendered = () => {
          preview.channel.off("storyRendered", rendered);
          resolve();
        };
        preview.channel.on("storyRendered", rendered);
        preview.channel.emit("forceRemount", { storyId });
      }),
  );
}

/** Enters the address and waits for the code to be asked for. */
async function startSignIn(page: Page, email = "ada@kestrel.example"): Promise<void> {
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Continue with Email" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Check Your Email" })).toBeVisible();
}

/** Enters a code from the email and verifies it. */
async function enterEmailCode(page: Page, code: string): Promise<void> {
  await page.getByLabel("Code from the email").fill(code);
  await page.getByRole("button", { name: "Verify" }).click();
}

test.describe("the return target", () => {
  test("is a path of the page's own origin: a page of the console or an OAuth client's authorize request", async ({
    page,
  }) => {
    for (const [story, target] of [
      ["routes-sign-in--return-to-console-page", "/notes/notebooks?x=1"],
      ["routes-sign-in--return-to-authorize", "/api/platform/v1/auth/oauth/authorize?client_id=c&state=s"],
    ] as const) {
      // With a session, the sign-in leaves at once.
      await openStory(page, story);
      await expect(page.getByRole("heading", { level: 1, name: `Left for ${target}` })).toBeVisible();
      expect(await leaves(page)).toEqual([target]);
    }
  });

  // A test for each story: together their page loads take longer than one test may on a busy runner.
  for (const story of [
    "return-to-nothing",
    "return-to-other-origin",
    "return-to-scheme-relative",
    "return-to-backslash",
    "return-to-tab",
    "return-to-sign-in",
    "return-to-sign-in-with-slash",
    "return-to-sign-in-by-dots",
    "return-to-encoded-sign-in",
    "return-to-broken-encoding",
  ]) {
    test(`is the start page for no target, another origin or the sign-in itself: ${story}`, async ({
      page,
    }) => {
      await openStory(page, `routes-sign-in--${story}`);
      await expect(page.getByRole("heading", { level: 1, name: "Left for /" })).toBeVisible();
      expect(await leaves(page)).toEqual(["/"]);
    });
  }

  test("is carried by the sign-in a page of the console asks for, with its whole query", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-from-console");
    await startSignIn(page);
    await enterEmailCode(page, "123456");
    await expect(page.getByRole("heading", { level: 1, name: "Left for /notes?a=1&b=2" })).toBeVisible();
    expect(await leaves(page)).toEqual(["/notes?a=1&b=2"]);
  });

  test("the screens without the console are known by their path, a trailing slash included", async ({
    page,
  }) => {
    await openStory(page, "routes-consent--consent-with-slash");
    await expect(
      page.getByRole("heading", { level: 1, name: "Allow Claude Desktop to act as you in Notes?" }),
    ).toBeVisible();
    await openStory(page, "routes-accept-invitation--accept-invitation-without-token");
    await expect(
      page.getByRole("heading", { level: 1, name: "This invitation link is incomplete" }),
    ).toBeVisible();
    // Every other path is the console's, below the sign-in too.
    await openStory(page, "routes-sign-in--sign-in-subpage");
    await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
    await openStory(page, "routes-home--home");
    await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  });
});

test.describe("the sign-in", () => {
  test("signs in with the email code and leaves for the return target", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in");
    const sent = recordAuthRequests(page);
    await expect(page.getByRole("heading", { level: 1, name: "Sign In to Fundus" })).toBeVisible();
    await expectSettledAccessible(page);

    await startSignIn(page);
    await expect(page.getByText("If ada@kestrel.example can sign in here")).toBeVisible();
    await expect(page.getByLabel("Code from the email")).toBeFocused();
    await expectSettledAccessible(page);
    expect(await savedSignIn(page)).toEqual({ id: SIGN_IN_ID, email: "ada@kestrel.example" });

    await enterEmailCode(page, "123456");
    await expect(page.getByRole("heading", { level: 1, name: "Left for /organization/users" })).toBeVisible();
    expect(await leaves(page)).toEqual(["/organization/users"]);
    expect(await savedSignIn(page)).toBeUndefined();
    const posts = sent.filter((request) => request.method === "POST");
    expect(posts.map(({ path, body }) => ({ path, body }))).toEqual([
      { path: SIGN_INS, body: { data: { type: "sign-ins", attributes: { email: "ada@kestrel.example" } } } },
      {
        path: `${SIGN_INS}/${SIGN_IN_ID}/verify-email-code`,
        body: { data: { type: "sign-in-codes", attributes: { code: "123456" } } },
      },
    ]);
    // A new key per attempt, so a request the browser repeats is not counted twice.
    expect(new Set(posts.map((request) => request.idempotencyKey)).size).toBe(2);
    expect(posts.every((request) => (request.idempotencyKey ?? "") !== "")).toBe(true);
  });

  test("skips the sign-in with a session, unless asked to sign in again", async ({ page }) => {
    await openStory(page, "routes-sign-in--return-to-console-page");
    await expect(
      page.getByRole("heading", { level: 1, name: "Left for /notes/notebooks?x=1" }),
    ).toBeVisible();

    await openStory(page, "routes-sign-in--sign-in-again");
    await expect(page.getByLabel("Email")).toBeVisible();
    expect(await leaves(page)).toEqual([]);
    await startSignIn(page);
    await enterEmailCode(page, "123456");
    await expect(page.getByRole("heading", { level: 1, name: "Left for /teams" })).toBeVisible();
    expect(await leaves(page)).toEqual(["/teams"]);
  });

  test("shows a wrong code with the attempts left and starts again once it failed", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-with-wrong-codes");
    await startSignIn(page);
    await enterEmailCode(page, "000000");
    await expect(page.getByRole("alert")).toHaveText("That code is not correct. Check it and try again.");
    await expect(page.getByText("1 attempt left")).toBeVisible();

    await enterEmailCode(page, "111111");
    await expect(page.getByRole("alert")).toHaveText(
      "Too many wrong codes. Start again with your email address.",
    );
    await expect(page.getByLabel("Email")).toBeVisible();
    expect(await savedSignIn(page)).toBeUndefined();
  });

  test("says when the next sign-in code goes out, and lets the user enter another address", async ({
    page,
  }) => {
    await page.clock.install({ time: new Date("2027-01-15T10:00:00") });
    await openStory(page, "routes-sign-in--sign-in-without-code");
    await page.getByLabel("Email").fill("ada@kestrel.example");
    const submit = page.getByRole("button", { name: "Continue with Email" });
    await submit.click();
    await expect(page.getByRole("alert")).toHaveText(
      /^No sign-in code can be sent right now\. Try again from Jan 15, 2027, 12:0\d\sPM\.$/u,
    );
    await expect(submit).toBeDisabled();
    await page.clock.fastForward(60_000);
    await expect(submit).toBeEnabled();
  });

  test("turns the action off for the Retry-After of a 429", async ({ page }) => {
    await page.clock.install();
    await openStory(page, "routes-sign-in--sign-in-rate-limited");
    await page.getByLabel("Email").fill("ada@kestrel.example");
    const submit = page.getByRole("button", { name: "Continue with Email" });
    await submit.click();
    await expect(page.getByRole("alert")).toHaveText("Too many attempts. Wait a moment, then try again.");
    await expect(submit).toBeDisabled();

    // `Retry-After: 20`, not the 30 seconds without one.
    await page.clock.fastForward(19_000);
    await expect(submit).toBeDisabled();
    await page.clock.fastForward(1_000);
    await expect(submit).toBeEnabled();
  });

  test("enrols an authenticator app and shows the recovery codes once", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-enrolling-mfa");
    const sent = recordAuthRequests(page);
    await startSignIn(page);
    await enterEmailCode(page, "123456");
    await expect(page.getByRole("heading", { level: 1, name: "Set Up an Authenticator App" })).toBeVisible();

    await page.getByLabel("Name of the app").fill("Phone");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("JBSW Y3DP EHPK 3PXP")).toBeVisible();
    await expectSettledAccessible(page);
    await page.getByLabel("Authenticator code").fill("654321");
    await page.getByRole("button", { name: "Verify" }).click();

    const codes = page.getByRole("list", { name: "Recovery codes" });
    await expect(codes.getByRole("listitem")).toHaveCount(10);
    expect(await leaves(page)).toEqual([]);
    await page.getByRole("checkbox", { name: "I have saved these codes" }).check();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Left for /organization/users" })).toBeVisible();
    expect(await leaves(page)).toEqual(["/organization/users"]);
    await expect(page.getByText("ABCDE-FGH00")).toHaveCount(0);
    expect(JSON.stringify(await page.evaluate(() => history.state))).not.toContain("ABCDE");
    expect(
      sent
        .filter((request) => /enroll-mfa|verify-mfa/u.test(request.path))
        .map(({ path, body }) => ({ path, body })),
    ).toEqual([
      {
        path: `${SIGN_INS}/${SIGN_IN_ID}/enroll-mfa`,
        body: { data: { type: "mfa-factors", attributes: { name: "Phone" } } },
      },
      {
        path: `${SIGN_INS}/${SIGN_IN_ID}/verify-mfa`,
        body: { data: { type: "mfa-codes", attributes: { code: "654321" } } },
      },
    ]);
  });

  test("asks for an authenticator or a recovery code", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-with-mfa");
    const sent = recordAuthRequests(page);
    await startSignIn(page);
    await enterEmailCode(page, "123456");
    await page.getByRole("button", { name: "Use a Recovery Code Instead" }).click();
    await page.getByLabel("Recovery code").fill("abcde-fghij");
    await page.getByRole("button", { name: "Verify" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Left for /organization/users" })).toBeVisible();
    expect(
      sent.filter((request) => request.path.endsWith("/verify-mfa")).map((request) => request.body),
    ).toEqual([{ data: { type: "mfa-codes", attributes: { recoveryCode: "abcde-fghij" } } }]);
  });

  test("resumes the sign-in of this history entry after a reload", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-with-mfa");
    await startSignIn(page);
    await enterEmailCode(page, "123456");
    await expect(page.getByRole("heading", { level: 1, name: "Two-Factor Authentication" })).toBeVisible();

    const read = page.waitForRequest(
      (request) =>
        request.method() === "GET" && new URL(request.url()).pathname === `${SIGN_INS}/${SIGN_IN_ID}`,
    );
    await reloadScreen(page);
    await read;
    await expect(page.getByRole("heading", { level: 1, name: "Two-Factor Authentication" })).toBeVisible();
  });

  test("says the recovery codes are lost after a reload before they were confirmed", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-enrolling-mfa");
    await startSignIn(page);
    await enterEmailCode(page, "123456");
    await page.getByLabel("Name of the app").fill("Phone");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Authenticator code").fill("654321");
    await page.getByRole("button", { name: "Verify" }).click();
    await expect(page.getByRole("list", { name: "Recovery codes" })).toBeVisible();

    await reloadScreen(page);
    await expect(
      page.getByRole("heading", { level: 1, name: "Your authenticator app is set up" }),
    ).toBeVisible();
    expect(await leaves(page)).toEqual([]);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Left for /organization/users" })).toBeVisible();
    expect(await leaves(page)).toEqual(["/organization/users"]);
    expect(await savedSignIn(page)).toBeUndefined();
  });

  test("never continues with another account's session after a reload", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-completed-for-another-account");
    await startSignIn(page);
    await reloadScreen(page);
    await expect(page.getByRole("alert")).toHaveText("Sign in again to continue.");
    await expect(page.getByLabel("Email")).toBeVisible();
    expect(await leaves(page)).toEqual([]);
  });

  test("offers to try again when the state cannot be read after a wrong code", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-unreadable");
    await startSignIn(page);
    await enterEmailCode(page, "000000");
    await expect(page.getByRole("button", { name: "Try Again" })).toBeVisible();
    await expect(page.getByLabel("Code from the email")).toHaveCount(0);
  });

  test("keeps the sign-in when its state cannot be read and tries again", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-unreadable");
    await startSignIn(page);
    await reloadScreen(page);
    await expect(page.getByRole("alert")).toHaveText(
      "The platform could not be reached. Try again in a moment.",
    );
    expect(await savedSignIn(page)).toMatchObject({ id: SIGN_IN_ID });
    await page.getByRole("button", { name: "Try Again" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Two-Factor Authentication" })).toBeVisible();
  });

  test("starts again when the sign-in is gone", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-gone");
    await startSignIn(page);
    await reloadScreen(page);
    await expect(page.getByRole("alert")).toHaveText(
      "This sign-in is no longer valid. Start again with your email address.",
    );
    await expect(page.getByLabel("Email")).toBeVisible();
  });

  test("speaks German and has no accessibility violations", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-in-german");
    await expect(page.getByRole("heading", { level: 1, name: "Bei Fundus anmelden" })).toBeVisible();
    await expectSettledAccessible(page);
  });
});

test.describe("the consent screen", () => {
  const AUTHORIZATION = "/api/platform/v1/auth/authorizations/01900000-0016-7636-8c61-756465000000";

  test("shows what the application asks for and returns to it after approval", async ({ page }) => {
    await openStory(page, "routes-consent--consent");
    const sent = recordAuthRequests(page);
    await expect(
      page.getByRole("heading", { level: 1, name: "Allow Claude Desktop to act as you in Notes?" }),
    ).toBeVisible();
    await expect(page.getByText("127.0.0.1:33418")).toBeVisible();
    await expect(page.getByText("Your email address")).toBeVisible();
    await expectSettledAccessible(page);

    await page.getByRole("button", { name: "Allow" }).click();
    await expect(page.getByRole("heading", { level: 1, name: /^Left for / })).toBeVisible();
    expect(await leaves(page)).toEqual(["http://127.0.0.1:33418/callback?code=story-code"]);
    expect(sent.filter((request) => request.method === "POST")).toMatchObject([
      {
        path: `${AUTHORIZATION}/decide`,
        body: { data: { type: "authorization-decisions", attributes: { isApproved: true } } },
      },
    ]);
  });

  for (const [name, story, button] of [
    ["follows only the callback it showed", "consent-to-other-callback", "Allow"],
    ["refuses a callback whose own query changed", "consent-to-changed-query", "Allow"],
    ["never follows a redirect URI that runs a script", "consent-to-script", "Deny"],
  ] as const)
    test(name, async ({ page }) => {
      await openStory(page, `routes-consent--${story}`);
      await page.getByRole("button", { name: button }).click();
      await expect(page.getByRole("alert")).toHaveText("Your answer could not be saved. Try again.");
      expect(await leaves(page)).toEqual([]);
    });

  test("shows the scheme of a native app's callback", async ({ page }) => {
    await openStory(page, "routes-consent--consent-for-native-app");
    await expect(page.getByText("com.example.app://trusted.example")).toBeVisible();
  });

  test("says when the request is gone or was answered", async ({ page }) => {
    await openStory(page, "routes-consent--consent-gone");
    await expect(
      page.getByRole("heading", { level: 1, name: "This request is no longer valid" }),
    ).toBeVisible();
    await openStory(page, "routes-consent--consent-without-request");
    await expect(
      page.getByRole("heading", { level: 1, name: "This request is no longer valid" }),
    ).toBeVisible();
  });

  test("asks for sign-in with Fundus without a product", async ({ page }) => {
    await openStory(page, "routes-consent--consent-to-sign-in");
    await expect(
      page.getByRole("heading", { level: 1, name: "Sign in to Claude Desktop with your account?" }),
    ).toBeVisible();
  });
});

for (const { story, name, url } of [
  {
    story: "routes-sign-in--sign-in-with-privacy-notice",
    name: "Privacy Notice",
    url: "https://kestrel.example/privacy",
  },
  {
    story: "routes-sign-in--sign-in-with-privacy-notice-in-german",
    name: "Datenschutzerklärung",
    url: "https://kestrel.example/datenschutz",
  },
  {
    story: "routes-accept-invitation--accept-invitation-with-privacy-notice",
    name: "Privacy Notice",
    url: "https://kestrel.example/privacy",
  },
]) {
  test(`links the privacy notice the installation names: ${story}`, async ({ page }) => {
    await openStory(page, story);
    await expect(page.getByRole("link", { name })).toHaveAttribute("href", url);
    await expectSettledAccessible(page);
  });
}

test("links no privacy notice when the installation names none", async ({ page }) => {
  await openStory(page, "routes-sign-in--sign-in");
  await expect(
    page.getByRole("button", { name: "Continue" }).or(page.getByRole("textbox")).first(),
  ).toBeVisible();
  await expect(page.getByRole("link")).toHaveCount(0);
});

test.describe("accepting an invitation", () => {
  test("says the link is incomplete without a token", async ({ page }) => {
    await openStory(page, "routes-accept-invitation--accept-invitation-without-token");
    await expect(
      page.getByRole("heading", { level: 1, name: "This invitation link is incomplete" }),
    ).toBeVisible();
  });

  test("accepts with a name and leaves for the console", async ({ page }) => {
    await openStory(page, "routes-accept-invitation--accept-invitation");
    await page.getByLabel("Your name").fill("Ada Lovelace");
    await page.getByRole("button", { name: "Accept Invitation" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Left for /" })).toBeVisible();
  });

  test("accepts with a name and continues with the enrolment the organization requires", async ({ page }) => {
    await openStory(page, "routes-accept-invitation--accept-invitation-with-mfa");
    const sent = recordAuthRequests(page);
    await expectSettledAccessible(page);
    await page.getByLabel("Your name").fill("Ada Lovelace");
    await page.getByRole("button", { name: "Accept Invitation" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Set Up an Authenticator App" })).toBeVisible();
    expect(await leaves(page)).toEqual([]);
    expect(sent.filter((request) => request.method === "POST")).toMatchObject([
      {
        path: "/api/platform/v1/auth/invitation-acceptances",
        body: {
          data: {
            type: "invitation-acceptances",
            attributes: { token: "story-invitation", displayName: "Ada Lovelace" },
          },
        },
      },
    ]);
  });

  test("turns accepting off for the Retry-After of a 429", async ({ page }) => {
    await page.clock.install();
    await openStory(page, "routes-accept-invitation--accept-invitation-rate-limited");
    await page.getByLabel("Your name").fill("Ada");
    const accept = page.getByRole("button", { name: "Accept Invitation" });
    await accept.click();
    await expect(page.getByRole("alert")).toHaveText("Too many attempts. Wait a moment, then try again.");
    await expect(accept).toBeDisabled();

    // `Retry-After: 10`, not the 30 seconds without one.
    await page.clock.fastForward(9_000);
    await expect(accept).toBeDisabled();
    await page.clock.fastForward(1_000);
    await expect(accept).toBeEnabled();
  });

  test("says an invitation is invalid without telling why", async ({ page }) => {
    await openStory(page, "routes-accept-invitation--accept-invitation-invalid");
    await page.getByLabel("Your name").fill("Ada");
    await page.getByRole("button", { name: "Accept Invitation" }).click();
    await expect(page.getByRole("alert")).toHaveText(
      "This invitation is invalid, has expired or was already used. Ask for a new invitation.",
    );
  });
});

test("my applications lists the applications the user allowed and revokes one", async ({ page }) => {
  const applications =
    "/api/platform/v1/organization/users/01900000-0000-7616-8461-000000000000/authorized-applications";
  const sent: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith(applications))
      sent.push(`${request.method()} ${url.pathname}${decodeURIComponent(url.search)}`);
  });
  await openStory(page, "routes-my-applications--my-applications");
  await expect(page.getByRole("heading", { level: 1, name: "My Applications" })).toBeVisible();
  const table = page.getByRole("table", { name: "My Applications" });
  await expect(table.getByText("Claude Desktop")).toBeVisible();
  await expect(table.getByText("Acts as you in Notes")).toBeVisible();
  await expectSettledAccessible(page);

  await chooseRowAction(page, "Claude Desktop", "Revoke");
  await page.getByRole("alertdialog").getByRole("button", { name: "Revoke" }).click();
  await expect(page.getByText("No applications yet")).toBeVisible();
  expect(sent).toContain(`GET ${applications}?page[size]=100&sort=-authorizedAt`);
  expect(sent.filter((request) => request.startsWith("DELETE"))).toEqual([
    `DELETE ${applications}/01900000-0011-7636-8c61-756465000000`,
  ]);
});

test.describe("single sign-on", () => {
  const ENTRA = "01900000-0009-7737-846f-727900000001";
  const REDIRECT = "https://login.kestrel.example/authorize?client_id=fundus&state=s";

  test("offers only the email code without an identity provider", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in");
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Continue with (?!Email)/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Sign In with an Emergency Account" })).toHaveCount(0);
  });

  test("sends the browser to the one identity provider and returns to the target", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-with-one-provider");
    const sent = recordAuthRequests(page);
    await expect(page.getByRole("button", { name: "Continue with Kestrel Entra ID" })).toBeVisible();
    // Without enforcement, the email code stays next to it.
    await expect(page.getByLabel("Email")).toBeVisible();
    await expectSettledAccessible(page);

    await page.getByRole("button", { name: "Continue with Kestrel Entra ID" }).click();
    await expect(page.getByRole("heading", { level: 1, name: `Left for ${REDIRECT}` })).toBeVisible();
    expect(await leaves(page)).toEqual([REDIRECT]);
    const posts = sent.filter((request) => request.method === "POST");
    expect(posts.map(({ path, body }) => ({ path, body }))).toEqual([
      {
        path: SIGN_INS,
        body: {
          data: {
            type: "sign-ins",
            attributes: { method: "sso", identityProviderId: ENTRA, returnTo: "/organization/users" },
          },
        },
      },
    ]);
    expect(posts[0]?.idempotencyKey ?? "").not.toBe("");
  });

  test("offers every identity provider in the platform's order", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-with-providers");
    const buttons = page.getByRole("button", { name: /^Continue with Kestrel/ });
    await expect(buttons).toHaveText(["Continue with Kestrel Entra ID", "Continue with Kestrel Okta"]);
    await expect(page.getByLabel("Email")).toBeVisible();
    await expectSettledAccessible(page);
  });

  test("leads with the providers when it is enforced, the email code only for emergency accounts", async ({
    page,
  }) => {
    await openStory(page, "routes-sign-in--sign-in-with-sso-enforced");
    await expect(page.getByRole("button", { name: /^Continue with Kestrel/ })).toHaveCount(2);
    await expect(page.getByLabel("Email")).toHaveCount(0);
    await expectSettledAccessible(page);

    await page.getByRole("button", { name: "Sign In with an Emergency Account" }).click();
    await expect(page.getByLabel("Email")).toBeFocused();
    // The same answer for every address: whether it is a break-glass account is not shown.
    await startSignIn(page, "nobody@kestrel.example");
    await expect(page.getByText("If nobody@kestrel.example can sign in here")).toBeVisible();
  });

  test("says that the last single sign-on failed, without a reason", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-after-failed-sso");
    await expect(page.getByRole("alert")).toHaveText(
      "Single sign-on did not work. Try again, or ask an administrator of your organization.",
    );
    await expect(page.getByRole("button", { name: "Continue with Kestrel Entra ID" })).toBeVisible();
    await expectSettledAccessible(page);
  });

  test("says when the identity provider cannot be reached, and stays", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-with-unreachable-provider");
    await page.getByRole("button", { name: "Continue with Kestrel Entra ID" }).click();
    await expect(page.getByRole("alert")).toHaveText(
      "The identity provider could not be reached. Try again in a moment, or ask an administrator of your organization.",
    );
    expect(await leaves(page)).toEqual([]);
    await expect(page.getByRole("button", { name: "Continue with Kestrel Entra ID" })).toBeEnabled();
  });

  test("drops a provider that was removed meanwhile", async ({ page }) => {
    await openStory(page, "routes-sign-in--sign-in-with-removed-provider");
    await page.getByRole("button", { name: "Continue with Kestrel Entra ID" }).click();
    await expect(page.getByRole("alert")).toHaveText(
      "This identity provider is no longer available. Choose another way to sign in.",
    );
    await expect(page.getByRole("button", { name: "Continue with Kestrel Entra ID" })).toHaveCount(0);
    await expect(page.getByLabel("Email")).toBeVisible();
  });
});
