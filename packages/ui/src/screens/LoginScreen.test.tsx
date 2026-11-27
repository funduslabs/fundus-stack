import type { SsoMethod } from "@fundusstack/auth";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoginScreen } from "./LoginScreen.tsx";

afterEach(cleanup);

const methods = [{ type: "oidc", id: "entra", label: "Microsoft Entra ID" }, { type: "password" }] as const;

describe("LoginScreen", () => {
  it("renders one button per SSO method and starts SSO", () => {
    const onSsoSignIn = vi.fn<(method: SsoMethod) => void>();
    render(<LoginScreen productName="Fundus Audit" methods={methods} onSsoSignIn={onSsoSignIn} />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Microsoft Entra ID" }));
    expect(onSsoSignIn).toHaveBeenCalledWith(methods[0]);
  });

  it("submits email and password", () => {
    const onPasswordSignIn = vi.fn<(credentials: { email: string; password: string }) => void>();
    render(<LoginScreen productName="Fundus Audit" methods={methods} onPasswordSignIn={onPasswordSignIn} />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@acme.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(onPasswordSignIn).toHaveBeenCalledWith({ email: "ada@acme.com", password: "secret" });
  });

  it("hides the password form for SSO-only products", () => {
    render(<LoginScreen productName="Fundus Audit" methods={[methods[0]]} />);
    expect(screen.queryByLabelText("Password")).toBeNull();
  });
});
