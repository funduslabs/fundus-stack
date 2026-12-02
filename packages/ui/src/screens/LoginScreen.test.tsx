import type { AuthMethod, SsoMethod } from "@funduslabs/auth";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type LoginStep, LoginScreen, loginScreenLabels, type MfaSubmission } from "./LoginScreen.tsx";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const entra = { type: "oidc", id: "entra", label: "Microsoft Entra ID" } as const;
const methods: AuthMethod[] = [entra, { type: "email-code" }];
const codeStep = (resendAvailableAt: string | null, attemptsRemaining?: number): LoginStep => ({
  kind: "email-code",
  email: "ada@example.com",
  resendAvailableAt,
  attemptsRemaining,
});
const past = "2000-01-01T00:00:00Z";

describe("LoginScreen: email", () => {
  it("renders one button per SSO method and starts SSO", () => {
    const onSsoSignIn = vi.fn<(method: SsoMethod) => void>();
    render(<LoginScreen productName="Fundus" methods={methods} onSsoSignIn={onSsoSignIn} />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Microsoft Entra ID" }));
    expect(onSsoSignIn).toHaveBeenCalledWith(entra);
  });

  it("submits the email address", () => {
    const onEmailSubmit = vi.fn<(email: string) => void>();
    render(<LoginScreen productName="Fundus" methods={methods} onEmailSubmit={onEmailSubmit} />);
    const submit = screen.getByRole("button", { name: "Continue with email" });
    expect(submit).toHaveProperty("disabled", true);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: " ada@example.com " } });
    fireEvent.click(submit);
    expect(onEmailSubmit).toHaveBeenCalledWith("ada@example.com");
  });

  it("has no email form for SSO-only hosts and no password field at all", () => {
    render(<LoginScreen productName="Fundus" methods={[entra]} />);
    expect(screen.queryByLabelText("Email")).toBeNull();
    expect(document.querySelector("input[type=password]")).toBeNull();
  });

  it("hides the code form behind the emergency entry when SSO is enforced", () => {
    render(
      <LoginScreen productName="Fundus" methods={[entra, { type: "email-code", breakGlassOnly: true }]} />,
    );
    expect(screen.queryByLabelText("Email")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sign in with an emergency account" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  });

  it("shows the code form directly when breakGlassOnly comes without SSO buttons", () => {
    render(<LoginScreen productName="Fundus" methods={[{ type: "email-code", breakGlassOnly: true }]} />);
    expect(screen.getByLabelText("Email")).toBeTruthy();
  });
});

describe("LoginScreen: email code", () => {
  it("does not say whether the address exists", () => {
    render(<LoginScreen productName="Fundus" methods={methods} step={codeStep(past)} />);
    expect(
      screen.getByText("If ada@example.com can sign in here, we have sent it a 6-digit code."),
    ).toBeTruthy();
  });

  it("accepts exactly six digits as a one-time code", () => {
    const onEmailCodeSubmit = vi.fn<(code: string) => void>();
    render(
      <LoginScreen
        productName="Fundus"
        methods={methods}
        step={codeStep(past)}
        onEmailCodeSubmit={onEmailCodeSubmit}
      />,
    );
    const input = screen.getByLabelText("Code from the email");
    expect(input.getAttribute("inputmode")).toBe("numeric");
    expect(input.getAttribute("autocomplete")).toBe("one-time-code");
    const verify = screen.getByRole("button", { name: "Verify" });

    fireEvent.change(input, { target: { value: "12a45" } });
    expect(input).toHaveProperty("value", "1245");
    expect(verify).toHaveProperty("disabled", true);

    fireEvent.change(input, { target: { value: "123 4567" } });
    expect(input).toHaveProperty("value", "123456");
    fireEvent.click(verify);
    expect(onEmailCodeSubmit).toHaveBeenCalledWith("123456");
  });

  it("offers a resend when it is available", () => {
    const onResendCode = vi.fn<() => void>();
    render(
      <LoginScreen
        productName="Fundus"
        methods={methods}
        step={codeStep(past)}
        onResendCode={onResendCode}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Send a new code" }));
    expect(onResendCode).toHaveBeenCalledOnce();
  });

  it("counts down the resend and enables it afterwards", () => {
    vi.useFakeTimers({ now: new Date("2026-12-02T10:00:00Z") });
    render(<LoginScreen productName="Fundus" methods={methods} step={codeStep("2026-12-02T10:00:03Z")} />);
    expect(screen.getByRole("button", { name: "Send a new code in 3 s" })).toHaveProperty("disabled", true);
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("button", { name: "Send a new code" })).toHaveProperty("disabled", false);
  });

  it("disables the resend for good once none is left", () => {
    render(<LoginScreen productName="Fundus" methods={methods} step={codeStep(null)} />);
    expect(screen.getByRole("button", { name: "Send a new code" })).toHaveProperty("disabled", true);
    expect(screen.getByText(/No more codes can be sent/)).toBeTruthy();
  });

  it("shows the error and the attempts left after a wrong code", () => {
    render(
      <LoginScreen
        productName="Fundus"
        methods={methods}
        step={codeStep(past, 2)}
        error="This code is not correct."
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("This code is not correct.");
    expect(screen.getByText("2 attempts left")).toBeTruthy();
  });

  it("restarts with another address", () => {
    const onRestart = vi.fn<() => void>();
    render(
      <LoginScreen productName="Fundus" methods={methods} step={codeStep(past)} onRestart={onRestart} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Use another address" }));
    expect(onRestart).toHaveBeenCalledOnce();
  });

  it("moves focus to the code field when the step changes", () => {
    const { rerender } = render(<LoginScreen productName="Fundus" methods={methods} />);
    rerender(<LoginScreen productName="Fundus" methods={methods} step={codeStep(past)} />);
    expect(document.activeElement).toBe(screen.getByLabelText("Code from the email"));
  });
});

describe("LoginScreen: MFA", () => {
  it("submits an authenticator code", () => {
    const onMfaSubmit = vi.fn<(submission: MfaSubmission) => void>();
    render(
      <LoginScreen productName="Fundus" methods={methods} step={{ kind: "mfa" }} onMfaSubmit={onMfaSubmit} />,
    );
    fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "654321" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(onMfaSubmit).toHaveBeenCalledWith({ code: "654321" });
  });

  it("submits a pasted recovery code as entered", () => {
    const onMfaSubmit = vi.fn<(submission: MfaSubmission) => void>();
    render(
      <LoginScreen productName="Fundus" methods={methods} step={{ kind: "mfa" }} onMfaSubmit={onMfaSubmit} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Use a recovery code instead" }));
    const input = screen.getByLabelText("Recovery code");
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute("inputmode")).toBeNull();
    fireEvent.change(input, { target: { value: " 7kq2mxpa9d " } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(onMfaSubmit).toHaveBeenCalledWith({ recoveryCode: "7kq2mxpa9d" });
  });

  it("asks for the app's name before enrolling", () => {
    const onMfaEnroll = vi.fn<(name: string) => void>();
    render(
      <LoginScreen
        productName="Fundus"
        methods={methods}
        step={{ kind: "mfa-enrollment" }}
        onMfaEnroll={onMfaEnroll}
      />,
    );
    expect(screen.queryByRole("img")).toBeNull();
    fireEvent.change(screen.getByLabelText("Name of the app"), { target: { value: "Phone" } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onMfaEnroll).toHaveBeenCalledWith("Phone");
  });

  it("shows the QR code and key once the URI arrived and confirms with a code", () => {
    const onMfaSubmit = vi.fn<(submission: MfaSubmission) => void>();
    render(
      <LoginScreen
        productName="Fundus"
        methods={methods}
        step={{
          kind: "mfa-enrollment",
          otpauthUri: "otpauth://totp/Fundus:ada?secret=JBSWY3DPEHPK3PXP&issuer=Fundus",
        }}
        onMfaSubmit={onMfaSubmit}
      />,
    );
    expect(screen.getByRole("img", { name: "QR code for your authenticator app" })).toBeTruthy();
    expect(screen.getByText("JBSW Y3DP EHPK 3PXP")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "111222" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(onMfaSubmit).toHaveBeenCalledWith({ code: "111222" });
  });
});

describe("LoginScreen: recovery codes", () => {
  const recoveryCodes = ["AAAAA-BBBBB", "CCCCC-DDDDD"];

  it("continues only after the user confirmed saving the codes", () => {
    const onRecoveryCodesSaved = vi.fn<() => void>();
    render(
      <LoginScreen
        productName="Fundus"
        methods={methods}
        step={{ kind: "recovery-codes", recoveryCodes }}
        onRecoveryCodesSaved={onRecoveryCodesSaved}
      />,
    );
    expect(screen.getByRole("list", { name: "Recovery codes" }).textContent).toBe("AAAAA-BBBBBCCCCC-DDDDD");
    expect(screen.queryByRole("button", { name: "Use another address" })).toBeNull();
    const next = screen.getByRole("button", { name: "Continue" });
    expect(next).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByRole("checkbox", { name: "I have saved these codes" }));
    fireEvent.click(next);
    expect(onRecoveryCodesSaved).toHaveBeenCalledOnce();
  });

  it("never writes secrets to browser storage", () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    render(
      <LoginScreen productName="Fundus" methods={methods} step={{ kind: "recovery-codes", recoveryCodes }} />,
    );
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });
});

describe("LoginScreen: German", () => {
  it("renders every text from the labels", () => {
    render(
      <LoginScreen
        productName="Fundus"
        methods={methods}
        step={codeStep(null)}
        labels={loginScreenLabels.de}
      />,
    );
    expect(screen.getByRole("heading", { name: "Prüfen Sie Ihre E-Mails" })).toBeTruthy();
    expect(screen.getByLabelText("Code aus der E-Mail")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Andere Adresse verwenden" })).toBeTruthy();
  });
});
