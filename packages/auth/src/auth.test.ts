import { FundusError } from "@funduslabs/core";
import { describe, expect, it } from "vitest";
import {
  type AuthMethod,
  type AuthProvider,
  definePolicy,
  emailCodeMethod,
  requireSession,
  type Session,
  ssoMethods,
} from "./index.ts";

const policy = definePolicy({
  roles: {
    admin: ["*"],
    auditor: ["audit_log:read", "audit_log:export"],
    reviewer: ["access_review:*"],
  },
});

describe("definePolicy", () => {
  it("grants exact, resource-wildcard and global permissions", () => {
    expect(policy.can({ roles: ["auditor"] }, "audit_log:read")).toBe(true);
    expect(policy.can({ roles: ["auditor"] }, "audit_log:delete")).toBe(false);
    expect(policy.can({ roles: ["reviewer"] }, "access_review:approve")).toBe(true);
    expect(policy.can({ roles: ["reviewer"] }, "access_reviewer:approve")).toBe(false);
    expect(policy.can({ roles: ["admin"] }, "anything:goes")).toBe(true);
  });

  it("ignores unknown and prototype role names", () => {
    expect(policy.can({ roles: ["ghost", "constructor", "__proto__"] }, "audit_log:read")).toBe(false);
  });

  it("assert throws a forbidden error", () => {
    expect(() => policy.assert({ roles: [] }, "audit_log:read")).toThrow(FundusError);
    expect(() => policy.assert({ roles: [] }, "audit_log:read")).toThrow(
      'Missing permission "audit_log:read"',
    );
  });
});

describe("auth methods", () => {
  const methods: AuthMethod[] = [
    { type: "oidc", id: "entra", label: "Microsoft Entra ID" },
    { type: "saml", id: "okta", label: "Okta" },
    { type: "email-code", breakGlassOnly: true },
  ];

  it("splits SSO methods and the email code", () => {
    expect(ssoMethods(methods).map((m) => m.id)).toEqual(["entra", "okta"]);
    expect(emailCodeMethod(methods)).toEqual({ type: "email-code", breakGlassOnly: true });
  });

  it("has no email code for SSO-only lists", () => {
    expect(emailCodeMethod(methods.slice(0, 2))).toBeUndefined();
    expect(ssoMethods([{ type: "email-code" }])).toEqual([]);
  });
});

function session(expiresAt: string): Session {
  return {
    id: "ses_1",
    authMethod: "email-code",
    mfa: false,
    authenticatedAt: "2026-01-01T00:00:00Z",
    issuedAt: "2026-01-01T00:00:00Z",
    expiresAt,
    principal: { id: "usr_1", kind: "user", tenantId: "acme", roles: [] },
  };
}

function provider(value: Session | null): AuthProvider {
  return {
    getSession: async () => value,
    beginSso: async () => ({ redirectUrl: "" }),
    signOut: async () => {},
  };
}

describe("requireSession", () => {
  const request = new Request("https://example.test");

  it("returns valid sessions", async () => {
    const valid = session("2999-01-01T00:00:00Z");
    await expect(requireSession(provider(valid), request)).resolves.toBe(valid);
  });

  it("rejects missing and expired sessions", async () => {
    await expect(requireSession(provider(null), request)).rejects.toMatchObject({ status: 401 });
    await expect(requireSession(provider(session("2000-01-01T00:00:00Z")), request)).rejects.toMatchObject({
      code: "unauthenticated",
    });
  });
});
