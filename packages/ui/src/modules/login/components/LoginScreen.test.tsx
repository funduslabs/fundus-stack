import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, assert, describe, expect, it, vi } from "vitest";
import type { IAuthMethod } from "../interfaces/IAuthMethod.ts";
import type { ISsoMethod } from "../interfaces/ISsoMethod.ts";
import { UiTranslationProvider } from "../../../providers/UiTranslationProvider.tsx";
import type { ILoginStep } from "../interfaces/ILoginStep.ts";
import type { IMfaSubmission } from "../interfaces/IMfaSubmission.ts";
import { LoginScreen } from "./LoginScreen.tsx";

async function axeViolations() {
  const { violations } = await axe.run(document.body, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return violations.map((violation) => violation.id);
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const entra = { type: "oidc", id: "entra", label: "Microsoft Entra ID" } as const;
const methods: IAuthMethod[] = [entra, { type: "email-code" }];
const codeStep = (resendAvailableAt: string | null, attemptsRemaining?: number): ILoginStep => ({
  kind: "email-code",
  email: "ada@example.com",
  resendAvailableAt,
  attemptsRemaining,
});
const past = "2000-01-01T00:00:00Z";

describe("LoginScreen: email", () => {
  it("renders one button per SSO method and starts SSO", () => {
    const onSsoSignIn = vi.fn<(method: ISsoMethod) => void>();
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
    expect(screen.getByRole("button", { name: "Continue with Microsoft Entra ID" })).toBeTruthy();
    expect(screen.queryByLabelText("Email")).toBeNull();
    expect(document.querySelector("input[type=password]")).toBeNull();
  });

  it("hides the code form behind the emergency entry when SSO is enforced", () => {
    render(
      <LoginScreen productName="Fundus" methods={[entra, { type: "email-code", isBreakGlassOnly: true }]} />,
    );
    expect(screen.queryByLabelText("Email")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sign in with an emergency account" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  });

  it("shows the code form directly when isBreakGlassOnly comes without SSO buttons", () => {
    render(<LoginScreen productName="Fundus" methods={[{ type: "email-code", isBreakGlassOnly: true }]} />);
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

    expect(input.getAttribute("maxlength")).toBeNull();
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

  it("keeps the code until the host confirms a new one", () => {
    const { rerender } = render(<LoginScreen productName="Fundus" methods={methods} step={codeStep(past)} />);
    const input = screen.getByLabelText("Code from the email");
    fireEvent.change(input, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Send a new code" }));
    expect(input).toHaveProperty("value", "123456");
    rerender(<LoginScreen productName="Fundus" methods={methods} step={codeStep("2001-01-01T00:00:00Z")} />);
    expect(screen.getByLabelText("Code from the email")).toHaveProperty("value", "");
  });

  it("keeps the resend off for an unreadable timestamp", () => {
    render(<LoginScreen productName="Fundus" methods={methods} step={codeStep("not a date")} />);
    expect(screen.getByRole("button", { name: "Send a new code" })).toHaveProperty("disabled", true);
  });

  it("does not submit while the submit is rate-limited", () => {
    const onEmailCodeSubmit = vi.fn<(code: string) => void>();
    render(
      <LoginScreen
        productName="Fundus"
        methods={methods}
        step={codeStep(past)}
        disabledActions={["submit"]}
        onEmailCodeSubmit={onEmailCodeSubmit}
      />,
    );
    const input = screen.getByLabelText("Code from the email");
    fireEvent.change(input, { target: { value: "123456" } });
    const form = input.closest("form");
    assert.exists(form);
    fireEvent.submit(form);
    expect(onEmailCodeSubmit).not.toHaveBeenCalled();
  });

  it("enables the resend even if its time passed before the first tick", () => {
    vi.useFakeTimers({ now: new Date("2026-12-02T10:00:00Z") });
    const target = "2026-12-02T10:00:00.500Z";
    render(<LoginScreen productName="Fundus" methods={methods} step={codeStep(target)} />);
    vi.setSystemTime(new Date("2026-12-02T10:00:02Z"));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByRole("button", { name: "Send a new code" })).toHaveProperty("disabled", false);
  });

  it("counts down the resend, enables and announces it afterwards", () => {
    vi.useFakeTimers({ now: new Date("2026-12-02T10:00:00Z") });
    render(<LoginScreen productName="Fundus" methods={methods} step={codeStep("2026-12-02T10:00:03Z")} />);
    expect(screen.getByRole("button", { name: "Send a new code in 3 s" })).toHaveProperty("disabled", true);
    for (let second = 0; second < 3; second++)
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    expect(screen.getByRole("button", { name: "Send a new code" })).toHaveProperty("disabled", false);
    expect(screen.getByText("You can send a new code now.")).toBeTruthy();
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

  it("moves focus once the new step is no longer pending", () => {
    const { rerender } = render(<LoginScreen productName="Fundus" methods={methods} step={codeStep(past)} />);
    rerender(<LoginScreen productName="Fundus" methods={methods} step={{ kind: "mfa" }} isPending />);
    rerender(<LoginScreen productName="Fundus" methods={methods} step={{ kind: "mfa" }} />);
    expect(document.activeElement).toBe(screen.getByLabelText("Authenticator code"));
  });

  it("turns off single actions after a rate limit", () => {
    render(
      <LoginScreen
        productName="Fundus"
        methods={methods}
        step={codeStep(past)}
        disabledActions={["resend"]}
      />,
    );
    fireEvent.change(screen.getByLabelText("Code from the email"), { target: { value: "123456" } });
    expect(screen.getByRole("button", { name: "Verify" })).toHaveProperty("disabled", false);
    expect(screen.getByRole("button", { name: "Send a new code" })).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "Use another address" })).toHaveProperty("disabled", false);
  });
});

describe("LoginScreen: MFA", () => {
  it("submits an authenticator code", () => {
    const onMfaSubmit = vi.fn<(submission: IMfaSubmission) => void>();
    render(
      <LoginScreen productName="Fundus" methods={methods} step={{ kind: "mfa" }} onMfaSubmit={onMfaSubmit} />,
    );
    fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "654321" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(onMfaSubmit).toHaveBeenCalledWith({ code: "654321" });
  });

  it.each(["7KQ2M-XPA3D", "7kq2m-Xpa3d", "7kq2mxpa3d"])(
    "submits the pasted recovery code %s as entered, accessibly",
    async (pasted) => {
      const onMfaSubmit = vi.fn<(submission: IMfaSubmission) => void>();
      render(
        <LoginScreen
          productName="Fundus"
          methods={methods}
          step={{ kind: "mfa" }}
          onMfaSubmit={onMfaSubmit}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Use a recovery code instead" }));
      const input = screen.getByLabelText("Recovery code");
      expect(document.activeElement).toBe(input);
      expect(input.getAttribute("inputmode")).toBeNull();
      expect(await axeViolations()).toEqual([]);
      fireEvent.change(input, { target: { value: ` ${pasted} ` } });
      fireEvent.click(screen.getByRole("button", { name: "Verify" }));
      expect(onMfaSubmit).toHaveBeenCalledWith({ recoveryCode: pasted });
    },
  );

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
    const onMfaSubmit = vi.fn<(submission: IMfaSubmission) => void>();
    const { rerender } = render(
      <LoginScreen productName="Fundus" methods={methods} step={{ kind: "mfa-enrollment" }} />,
    );
    rerender(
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
    expect(document.activeElement).toBe(screen.getByLabelText("Authenticator code"));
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

  it("downloads the codes as a text file", async () => {
    let blob: Blob | undefined;
    const createObjectURL = vi.fn<(value: Blob) => string>((value) => {
      blob = value;
      return "blob:codes";
    });
    const revokeObjectURL = vi.fn<(url: string) => void>();
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL, revokeObjectURL }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    render(
      <LoginScreen productName="Fundus" methods={methods} step={{ kind: "recovery-codes", recoveryCodes }} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Download" }));
    expect(click).toHaveBeenCalledOnce();
    expect(await blob?.text()).toBe("AAAAA-BBBBB\nCCCCC-DDDDD\n");
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:codes");
    click.mockRestore();
    vi.unstubAllGlobals();
  });

  it("says so when the clipboard is unavailable", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn<(text: string) => Promise<void>>().mockRejectedValue(new Error("denied")) },
    });
    render(
      <LoginScreen productName="Fundus" methods={methods} step={{ kind: "recovery-codes", recoveryCodes }} />,
    );
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy codes" })));
    expect(screen.getByText("Could not copy. Select the text and copy it yourself.")).toBeTruthy();
  });

  it("focuses the codes after the enrolment", () => {
    const { rerender } = render(
      <LoginScreen productName="Fundus" methods={methods} step={{ kind: "mfa-enrollment" }} />,
    );
    rerender(
      <LoginScreen productName="Fundus" methods={methods} step={{ kind: "recovery-codes", recoveryCodes }} />,
    );
    expect(document.activeElement).toBe(screen.getByRole("list", { name: "Recovery codes" }));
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
  it("renders every text in the language of the UiTranslationProvider", () => {
    render(
      <UiTranslationProvider language="de">
        <LoginScreen productName="Fundus" methods={methods} step={codeStep(null)} />
      </UiTranslationProvider>,
    );
    expect(screen.getByRole("heading", { name: "Prüfen Sie Ihre E-Mails" })).toBeTruthy();
    expect(screen.getByLabelText("Code aus der E-Mail")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Andere Adresse verwenden" })).toBeTruthy();
  });
});
