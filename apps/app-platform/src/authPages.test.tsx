import { FundusError } from "@fundusstack/core";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import { createPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import { PlatformClientProvider } from "@fundusstack/platform-sdk/react";
import { UiTranslationProvider } from "@fundusstack/ui";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ISignInApi as SignInApi } from "./modules/identity/interfaces/ISignInApi.ts";
import type { ISignInDocument as SignInDocument } from "./modules/identity/interfaces/ISignInDocument.ts";
import type { ISignInStatus as SignInStatus } from "./modules/identity/interfaces/ISignInStatus.ts";
import { authPageOf } from "./modules/identity/services/authPageOf.ts";
import { createAuthFetch } from "./modules/identity/services/createAuthFetch.ts";
import { returnTargetOf } from "./modules/identity/services/returnTargetOf.ts";
import { signInPathFor } from "./modules/identity/services/signInPathFor.ts";
import type { IHostSession } from "./interfaces/IHostSession.ts";
import { HostProvider } from "./providers/HostProvider.tsx";
import { createHostI18n } from "./services/createHostI18n.ts";
import { AcceptInvitationPage } from "./modules/identity/components/AcceptInvitationPage.tsx";
import { ConsentPage } from "./modules/identity/components/ConsentPage.tsx";
import { SignInPage } from "./modules/identity/components/SignInPage.tsx";
import { createHostRouter } from "./services/createHostRouter.ts";

beforeEach(() => history.replaceState(null, "", "/sign-in"));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const en = createHostI18n("en");

function signIn(
  status: SignInStatus,
  extra: Partial<SignInDocument["data"]["attributes"]> = {},
  meta?: SignInDocument["meta"],
): SignInDocument {
  return {
    data: { id: "01900000-0005-7310-8000-000000000000", attributes: { status, ...extra } },
    ...(meta === undefined ? {} : { meta }),
  };
}

const codeSent = signIn("code_sent", {
  attemptsRemaining: 5,
  resendAvailableAt: new Date(Date.now() + 30_000).toISOString(),
});

function fakeApi(overrides: Partial<SignInApi> = {}): SignInApi {
  return {
    start: vi.fn<SignInApi["start"]>(async () => codeSent),
    read: vi.fn<SignInApi["read"]>(async () => codeSent),
    verifyEmailCode: vi.fn<SignInApi["verifyEmailCode"]>(async () => signIn("completed")),
    resendCode: vi.fn<SignInApi["resendCode"]>(async () => codeSent),
    enrollMfa: vi.fn<SignInApi["enrollMfa"]>(async () => signIn("mfa_enrollment_required")),
    verifyMfa: vi.fn<SignInApi["verifyMfa"]>(async () => signIn("completed")),
    acceptInvitation: vi.fn<SignInApi["acceptInvitation"]>(async () => signIn("completed")),
    hasSession: vi.fn<SignInApi["hasSession"]>(async () => false),
    sessionEmail: vi.fn<SignInApi["sessionEmail"]>(async () => "ada@example.com"),
    ...overrides,
  };
}

function wrongCode(): FundusError {
  return new FundusError("validation_failed", "The code is wrong.", {
    status: 422,
    details: { errors: [{ code: "validation_failed", source: { pointer: "/data/attributes/code" } }] },
  });
}

async function renderSignIn(api: SignInApi, input: { forceSignIn?: boolean; retryAfter?: number } = {}) {
  const onComplete = vi.fn<() => void>();
  await act(async () => {
    render(
      <SignInPage
        i18n={en}
        api={api}
        retryAfter={() => input.retryAfter}
        {...(input.forceSignIn === undefined ? {} : { forceSignIn: input.forceSignIn })}
        onComplete={onComplete}
      />,
    );
  });
  return { onComplete };
}

async function type(label: string, value: string) {
  await act(async () => {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  });
}

async function click(name: string) {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
}

async function noViolations() {
  const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
}

describe("the return target", () => {
  it("is a path of the page's own origin, else the start page", () => {
    expect(returnTargetOf("/notes/notebooks?x=1")).toBe("/notes/notebooks?x=1");
    expect(returnTargetOf("/api/platform/v1/auth/oauth/authorize?client_id=c&state=s")).toBe(
      "/api/platform/v1/auth/oauth/authorize?client_id=c&state=s",
    );
    expect(returnTargetOf(null)).toBe("/");
    expect(returnTargetOf("https://evil.example/")).toBe("/");
    expect(returnTargetOf("//evil.example/")).toBe("/");
    expect(returnTargetOf("/\\evil.example")).toBe("/");
    expect(returnTargetOf("/\t/evil.example")).toBe("/");
    expect(returnTargetOf("/sign-in?returnTo=/")).toBe("/");
    expect(returnTargetOf("/sign-in/?prompt=login")).toBe("/");
    expect(returnTargetOf("/notes/../sign-in")).toBe("/");
    expect(returnTargetOf("/%73ign-in")).toBe("/");
    expect(returnTargetOf("/%E0")).toBe("/");
  });

  it("is carried by the sign-in path", () => {
    expect(signInPathFor("/notes?a=1&b=2")).toBe("/sign-in?returnTo=%2Fnotes%3Fa%3D1%26b%3D2");
  });

  it("knows the screens without the console", () => {
    expect(authPageOf("/sign-in")).toBe("signIn");
    expect(authPageOf("/consent/")).toBe("consent");
    expect(authPageOf("/invitations/accept")).toBe("acceptInvitation");
    expect(authPageOf("/sign-in/more")).toBeUndefined();
    expect(authPageOf("/")).toBeUndefined();
  });
});

describe("the platform fetch of the screens", () => {
  it("keeps the Retry-After of a 429", async () => {
    const { fetch, retryAfter } = createAuthFetch("en", async () =>
      Response.json(
        { errors: [{ status: "429", code: "rate_limited", title: "Slow down" }] },
        {
          status: 429,
          headers: { "retry-after": "12" },
        },
      ),
    );
    await expect(fetch("/api/platform/v1/auth/sign-ins", { method: "POST" })).rejects.toMatchObject({
      code: "rate_limited",
    });
    expect(retryAfter()).toBe(12);
  });
});

describe("the sign-in", () => {
  it("signs in with the email code and leaves for the return target", async () => {
    const api = fakeApi();
    const { onComplete } = await renderSignIn(api);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Sign in to Fundus");
    await type("Email", "ada@example.com");
    await click("Continue with email");
    expect(api.start).toHaveBeenCalledWith("ada@example.com");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Check your email");
    expect(screen.getByText(/If ada@example.com can sign in here/)).toBeTruthy();
    expect(history.state).toMatchObject({
      fundusSignIn: { id: "01900000-0005-7310-8000-000000000000", email: "ada@example.com" },
    });
    await type("Code from the email", "123456");
    await click("Verify");
    expect(api.verifyEmailCode).toHaveBeenCalledWith("01900000-0005-7310-8000-000000000000", "123456");
    expect(onComplete).toHaveBeenCalledOnce();
    expect(history.state?.fundusSignIn).toBeUndefined();
  });

  it("skips the sign-in with a session, unless asked to sign in again", async () => {
    const api = fakeApi({ hasSession: vi.fn<SignInApi["hasSession"]>(async () => true) });
    const { onComplete } = await renderSignIn(api);
    expect(onComplete).toHaveBeenCalledOnce();
    cleanup();
    const again = await renderSignIn(api, { forceSignIn: true });
    expect(again.onComplete).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Email")).toBeTruthy();
  });

  it("shows a wrong code with the attempts left and starts again once it failed", async () => {
    const api = fakeApi({
      verifyEmailCode: vi.fn<SignInApi["verifyEmailCode"]>(async () => {
        throw wrongCode();
      }),
      read: vi
        .fn<SignInApi["read"]>()
        .mockResolvedValueOnce(signIn("code_sent", { attemptsRemaining: 1, resendAvailableAt: null }))
        .mockResolvedValueOnce(signIn("failed")),
    });
    await renderSignIn(api);
    await type("Email", "ada@example.com");
    await click("Continue with email");
    await type("Code from the email", "000000");
    await click("Verify");
    expect(screen.getByRole("alert").textContent).toBe("That code is not correct. Check it and try again.");
    expect(screen.getByText("1 attempt left")).toBeTruthy();
    await type("Code from the email", "111111");
    await click("Verify");
    expect(screen.getByRole("alert").textContent).toBe(
      "Too many wrong codes. Start again with your email address.",
    );
    expect(screen.getByLabelText("Email")).toBeTruthy();
  });

  it("turns the action off for the Retry-After of a 429", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const api = fakeApi({
      start: vi.fn<SignInApi["start"]>(async () => {
        throw new FundusError("rate_limited", "Too many requests.", { status: 429 });
      }),
    });
    await renderSignIn(api, { retryAfter: 20 });
    await type("Email", "ada@example.com");
    await click("Continue with email");
    expect(screen.getByRole("alert").textContent).toBe("Too many attempts. Wait a moment, then try again.");
    const submit = screen.getByRole("button", { name: "Continue with email" });
    expect((submit as HTMLButtonElement).disabled).toBe(true);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });
    expect((submit as HTMLButtonElement).disabled).toBe(false);
  });

  it("enrols an authenticator app and shows the recovery codes once", async () => {
    const recoveryCodes = Array.from(
      { length: 10 },
      (_, index) => `ABCDE-FGH${String(index).padStart(2, "0")}`,
    );
    const api = fakeApi({
      verifyEmailCode: vi.fn<SignInApi["verifyEmailCode"]>(async () => signIn("mfa_enrollment_required")),
      enrollMfa: vi.fn<SignInApi["enrollMfa"]>(async () =>
        signIn(
          "mfa_enrollment_required",
          {},
          { secret: "otpauth://totp/Fundus:ada?secret=JBSWY3DPEHPK3PXP" },
        ),
      ),
      verifyMfa: vi.fn<SignInApi["verifyMfa"]>(async () =>
        signIn("completed", {}, { secret: recoveryCodes }),
      ),
    });
    const { onComplete } = await renderSignIn(api);
    await type("Email", "ada@example.com");
    await click("Continue with email");
    await type("Code from the email", "123456");
    await click("Verify");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Set up an authenticator app");
    await type("Name of the app", "Phone");
    await click("Continue");
    expect(api.enrollMfa).toHaveBeenCalledWith("01900000-0005-7310-8000-000000000000", "Phone");
    expect(screen.getByText("JBSW Y3DP EHPK 3PXP")).toBeTruthy();
    await noViolations();
    await type("Authenticator code", "654321");
    await click("Verify");
    expect(api.verifyMfa).toHaveBeenCalledWith("01900000-0005-7310-8000-000000000000", { code: "654321" });
    const list = screen.getByRole("list", { name: "Recovery codes" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(10);
    expect(onComplete).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(screen.getByRole("checkbox", { name: "I have saved these codes" }));
    });
    await click("Continue");
    expect(onComplete).toHaveBeenCalledOnce();
    expect(screen.queryByText(recoveryCodes[0] ?? "")).toBeNull();
    expect(JSON.stringify(history.state)).not.toContain("ABCDE");
  });

  it("asks for an authenticator or a recovery code", async () => {
    const api = fakeApi({
      verifyEmailCode: vi.fn<SignInApi["verifyEmailCode"]>(async () => signIn("mfa_required")),
    });
    await renderSignIn(api);
    await type("Email", "ada@example.com");
    await click("Continue with email");
    await type("Code from the email", "123456");
    await click("Verify");
    await click("Use a recovery code instead");
    await type("Recovery code", "abcde-fghij");
    await click("Verify");
    expect(api.verifyMfa).toHaveBeenCalledWith("01900000-0005-7310-8000-000000000000", {
      recoveryCode: "abcde-fghij",
    });
  });

  it("resumes the sign-in of this history entry after a reload", async () => {
    history.replaceState(
      { fundusSignIn: { id: "01900000-0005-7310-8000-000000000000", email: "ada@example.com" } },
      "",
      "/sign-in",
    );
    const api = fakeApi({ read: vi.fn<SignInApi["read"]>(async () => signIn("mfa_required")) });
    await renderSignIn(api);
    expect(api.read).toHaveBeenCalledWith("01900000-0005-7310-8000-000000000000");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Two-factor authentication");
  });

  it("says the recovery codes are lost after a reload before they were confirmed", async () => {
    history.replaceState(
      {
        fundusSignIn: {
          id: "01900000-0005-7310-8000-000000000000",
          email: "ada@example.com",
          enrolling: true,
        },
      },
      "",
      "/sign-in",
    );
    const api = fakeApi({ read: vi.fn<SignInApi["read"]>(async () => signIn("completed")) });
    const { onComplete } = await renderSignIn(api);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Your authenticator app is set up");
    expect(onComplete).not.toHaveBeenCalled();
    await click("Continue");
    expect(onComplete).toHaveBeenCalledOnce();
    expect(history.state?.fundusSignIn).toBeUndefined();
  });

  it("never continues with another account's session after a reload", async () => {
    history.replaceState(
      { fundusSignIn: { id: "01900000-0005-7310-8000-000000000000", email: "ada@example.com" } },
      "",
      "/sign-in",
    );
    const api = fakeApi({
      read: vi.fn<SignInApi["read"]>(async () => signIn("completed")),
      sessionEmail: vi.fn<SignInApi["sessionEmail"]>(async () => "eve@example.com"),
    });
    const { onComplete } = await renderSignIn(api);
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Sign in again to continue.");
    expect(screen.getByLabelText("Email")).toBeTruthy();
  });

  it("offers to try again when the state cannot be read after a wrong code", async () => {
    const api = fakeApi({
      verifyEmailCode: vi.fn<SignInApi["verifyEmailCode"]>(async () => {
        throw wrongCode();
      }),
      read: vi.fn<SignInApi["read"]>(async () => {
        throw new FundusError("unavailable", "Unreachable.", { status: 503 });
      }),
    });
    await renderSignIn(api);
    await type("Email", "ada@example.com");
    await click("Continue with email");
    await type("Code from the email", "000000");
    await click("Verify");
    expect(screen.queryByLabelText("Code from the email")).toBeNull();
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("keeps the sign-in when its state cannot be read and tries again", async () => {
    history.replaceState(
      { fundusSignIn: { id: "01900000-0005-7310-8000-000000000000", email: "ada@example.com" } },
      "",
      "/sign-in",
    );
    const api = fakeApi({
      read: vi
        .fn<SignInApi["read"]>()
        .mockRejectedValueOnce(new FundusError("unavailable", "Unreachable.", { status: 503 }))
        .mockResolvedValueOnce(signIn("mfa_required")),
    });
    await renderSignIn(api);
    expect(screen.getByRole("alert").textContent).toBe(
      "The platform could not be reached. Try again in a moment.",
    );
    expect(history.state).toMatchObject({ fundusSignIn: { id: "01900000-0005-7310-8000-000000000000" } });
    await click("Try again");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Two-factor authentication");
  });

  it("starts again when the sign-in is gone", async () => {
    history.replaceState(
      { fundusSignIn: { id: "01900000-0005-7310-8000-000000000000", email: "ada@example.com" } },
      "",
      "/sign-in",
    );
    const api = fakeApi({
      read: vi.fn<SignInApi["read"]>(async () => {
        throw new FundusError("not_found", "Not found.", { status: 404 });
      }),
    });
    await renderSignIn(api);
    expect(screen.getByRole("alert").textContent).toBe(
      "This sign-in is no longer valid. Start again with your email address.",
    );
    expect(screen.getByLabelText("Email")).toBeTruthy();
  });

  it("speaks German and has no accessibility violations", async () => {
    // `createAuthPage` sets the language of the UI kit as here.
    await act(async () => {
      render(
        <UiTranslationProvider language="de">
          <SignInPage
            i18n={createHostI18n("de")}
            api={fakeApi()}
            retryAfter={() => undefined}
            onComplete={() => {}}
          />
        </UiTranslationProvider>,
      );
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Bei Fundus anmelden");
    await noViolations();
  });
});

/** A platform fetch that answers the given paths. */
function fetchAnswering(answers: Record<string, () => Response>) {
  return vi.fn<(input: string | URL | Request) => Promise<Response>>(async (input) => {
    const answer = answers[input instanceof Request ? input.url : input.toString()];
    if (answer === undefined)
      throw new Error(`Unexpected ${input instanceof Request ? input.url : input.toString()}`);
    return answer();
  });
}

describe("the consent screen", () => {
  const authorization = {
    data: {
      id: "01900000-0016-7310-8000-000000000000",
      attributes: {
        status: "pending",
        clientName: "Claude",
        clientUri: "https://claude.example",
        redirectUri: "http://127.0.0.1:7777/callback",
        product: "mcp-gateway",
        productName: "MCP Gateway",
        claims: ["openid", "email"],
      },
    },
  };

  async function renderConsent(
    fetch: ReturnType<typeof fetchAnswering>,
    id: string | null = "01900000-0016-7310-8000-000000000000",
  ) {
    const navigate = vi.fn<(url: string) => void>();
    await act(async () => {
      render(<ConsentPage i18n={en} fetch={fetch} authorizationId={id} navigate={navigate} />);
    });
    return { navigate };
  }

  it("shows what the application asks for and returns to it after approval", async () => {
    const fetch = fetchAnswering({
      "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000": () =>
        Response.json(authorization),
      "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000/decide": () =>
        Response.json({
          ...authorization,
          meta: { redirectUri: "http://127.0.0.1:7777/callback?code=c&state=s" },
        }),
    });
    const { navigate } = await renderConsent(fetch);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Allow Claude to act as you in MCP Gateway?",
    );
    expect(screen.getByText("127.0.0.1:7777")).toBeTruthy();
    expect(screen.getByText("Your email address")).toBeTruthy();
    await noViolations();
    await click("Allow");
    const [, init] = fetch.mock.calls[1] as unknown as [string, RequestInit];
    expect(JSON.parse(await new Response(init.body).text())).toEqual({
      data: { type: "authorization-decisions", attributes: { approved: true } },
    });
    expect(navigate).toHaveBeenCalledWith("http://127.0.0.1:7777/callback?code=c&state=s");
  });

  it("follows only the callback it showed", async () => {
    const fetch = fetchAnswering({
      "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000": () =>
        Response.json(authorization),
      "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000/decide": () =>
        Response.json({ ...authorization, meta: { redirectUri: "https://evil.example/callback?code=c" } }),
    });
    const { navigate } = await renderConsent(fetch);
    await click("Allow");
    expect(navigate).not.toHaveBeenCalled();
  });

  it("refuses a callback whose own query changed", async () => {
    const withQuery = {
      data: {
        ...authorization.data,
        attributes: {
          ...authorization.data.attributes,
          redirectUri: "http://127.0.0.1:7777/callback?tenant=a",
        },
      },
    };
    const fetch = fetchAnswering({
      "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000": () =>
        Response.json(withQuery),
      "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000/decide": () =>
        Response.json({
          ...withQuery,
          meta: { redirectUri: "http://127.0.0.1:7777/callback?tenant=b&code=c" },
        }),
    });
    const { navigate } = await renderConsent(fetch);
    await click("Allow");
    expect(navigate).not.toHaveBeenCalled();
  });

  it("shows the scheme of a native app's callback", async () => {
    const native = {
      data: {
        ...authorization.data,
        attributes: { ...authorization.data.attributes, redirectUri: "com.example.app://trusted.example/cb" },
      },
    };
    await renderConsent(
      fetchAnswering({
        "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000": () =>
          Response.json(native),
      }),
    );
    expect(screen.getByText("com.example.app://trusted.example")).toBeTruthy();
  });

  it("never follows a redirect URI that runs a script", async () => {
    const fetch = fetchAnswering({
      "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000": () =>
        Response.json(authorization),
      "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000/decide": () =>
        Response.json({ ...authorization, meta: { redirectUri: "javascript:alert(1)" } }),
    });
    const { navigate } = await renderConsent(fetch);
    await click("Deny");
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Your answer could not be saved. Try again.");
  });

  it("says when the request is gone or was answered", async () => {
    await renderConsent(
      fetchAnswering({
        "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000": () => {
          throw new FundusError("not_found", "Not found.", { status: 404 });
        },
      }),
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("This request is no longer valid");
    cleanup();
    await renderConsent(fetchAnswering({}), null);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("This request is no longer valid");
  });

  it("asks for sign-in with Fundus without a product", async () => {
    const signInOnly = {
      data: {
        ...authorization.data,
        attributes: { ...authorization.data.attributes, product: null, productName: null },
      },
    };
    await renderConsent(
      fetchAnswering({
        "/api/platform/v1/auth/authorizations/01900000-0016-7310-8000-000000000000": () =>
          Response.json(signInOnly),
      }),
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Sign in to Claude with your account?",
    );
  });
});

describe("accepting an invitation", () => {
  it("says the link is incomplete without a token", async () => {
    await act(async () => {
      render(
        <AcceptInvitationPage
          i18n={en}
          api={fakeApi()}
          retryAfter={() => undefined}
          token={undefined}
          onComplete={() => {}}
        />,
      );
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("This invitation link is incomplete");
  });

  it("accepts with a name and continues with the enrolment the organization requires", async () => {
    const api = fakeApi({
      acceptInvitation: vi.fn<SignInApi["acceptInvitation"]>(async () => signIn("mfa_enrollment_required")),
    });
    const onComplete = vi.fn<() => void>();
    await act(async () => {
      render(
        <AcceptInvitationPage
          i18n={en}
          api={api}
          retryAfter={() => undefined}
          token="01900000-001d-7310-8000-000000000000"
          onComplete={onComplete}
        />,
      );
    });
    await noViolations();
    await type("Your name", "Ada Lovelace");
    await click("Accept invitation");
    expect(api.acceptInvitation).toHaveBeenCalledWith("01900000-001d-7310-8000-000000000000", "Ada Lovelace");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Set up an authenticator app");
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("turns accepting off for the Retry-After of a 429", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const api = fakeApi({
      acceptInvitation: vi.fn<SignInApi["acceptInvitation"]>(async () => {
        throw new FundusError("rate_limited", "Too many requests.", { status: 429 });
      }),
    });
    await act(async () => {
      render(
        <AcceptInvitationPage
          i18n={en}
          api={api}
          retryAfter={() => 10}
          token="01900000-001d-7310-8000-000000000000"
          onComplete={() => {}}
        />,
      );
    });
    await type("Your name", "Ada");
    await click("Accept invitation");
    const accept = screen.getByRole("button", { name: "Accept invitation" }) as HTMLButtonElement;
    expect(accept.disabled).toBe(true);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });
    expect(accept.disabled).toBe(false);
  });

  it("says an invitation is invalid without telling why", async () => {
    const api = fakeApi({
      acceptInvitation: vi.fn<SignInApi["acceptInvitation"]>(async () => {
        throw new FundusError("validation_failed", "Invalid token.", { status: 422 });
      }),
    });
    await act(async () => {
      render(
        <AcceptInvitationPage
          i18n={en}
          api={api}
          retryAfter={() => undefined}
          token="01900000-001d-7310-8000-000000000000"
          onComplete={() => {}}
        />,
      );
    });
    await type("Your name", "Ada");
    await click("Accept invitation");
    expect(screen.getByRole("alert").textContent).toBe(
      "This invitation is invalid, has expired or was already used. Ask for a new invitation.",
    );
  });
});

describe("my applications", () => {
  const session: IHostSession = {
    principal: { id: "01900000-0000-7310-8000-000000000000", type: "user", displayName: "Ada" },
    tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
    permissions: [],
    language: "en",
  };
  const listPath =
    "/api/platform/v1/organization/users/01900000-0000-7310-8000-000000000000/authorized-applications?page[size]=100&sort=-authorizedAt";

  it("lists the applications the user allowed and revokes one", async () => {
    let revoked = false;
    const requests: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn<(request: Request) => Promise<Response>>(async (request) => {
        const url = new URL(request.url);
        const path = decodeURIComponent(`${url.pathname}${url.search}`);
        requests.push(`${request.method} ${path}`);
        if (request.method === "DELETE") {
          revoked = true;
          return new Response(null, { status: 204 });
        }
        if (path !== listPath) return new Response(null, { status: 404 });
        return Response.json({
          data: revoked
            ? []
            : [
                {
                  type: "authorized-applications",
                  id: "01900000-0011-7310-8000-000000000000",
                  attributes: {
                    name: "Claude",
                    applicationStatus: "active",
                    signIn: null,
                    access: [{ product: "notes", authorizedAt: "2026-11-01T10:00:00Z", lastUsedAt: null }],
                    authorizedAt: "2026-11-01T10:00:00Z",
                    lastUsedAt: null,
                  },
                },
              ],
          links: { next: null },
        });
      }),
    );
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const fetch = createPlatformFetch();
    const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(fetch) });
    const { router } = createHostRouter({
      queryClient,
      history: createMemoryHistory({ initialEntries: ["/account/applications"] }),
    });
    await act(async () => {
      render(
        <HostProvider
          value={{
            session,
            modules: [],
            i18n: en,
            preferences: { language: "en", theme: "system" },
            setPreferences: () => {},
            signOut: () => {},
            events: { subscribe: () => () => {} },
            fetch,
          }}
        >
          <QueryClientProvider client={queryClient}>
            <PlatformClientProvider
              client={client}
              tenantId="01900000-0001-7310-8000-000000000000"
              principalId="01900000-0000-7310-8000-000000000000"
            >
              <RouterProvider router={router} />
            </PlatformClientProvider>
          </QueryClientProvider>
        </HostProvider>,
      );
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("My applications");
    const table = await screen.findByRole("table", { name: "My applications" });
    expect(await within(table).findByText("Claude")).toBeTruthy();
    expect(within(table).getByText("Acts as you in notes")).toBeTruthy();
    await noViolations();
    await click("Revoke Claude");
    await act(async () => {
      fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Revoke" }));
    });
    expect(await screen.findByText("No applications yet")).toBeTruthy();
    expect(requests).toContain(
      "DELETE /api/platform/v1/organization/users/01900000-0000-7310-8000-000000000000/authorized-applications/01900000-0011-7310-8000-000000000000",
    );
  });
});
