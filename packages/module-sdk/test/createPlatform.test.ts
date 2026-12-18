import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { PlatformToast } from "@fundusstack/module-sdk";
import { createPlatform, type CreatePlatformInput } from "@fundusstack/module-sdk/host";

const server = setupServer(
  http.get(`${location.origin}/api/mcp-gateway/v1/servers`, ({ request }) =>
    HttpResponse.json({ data: [], traceparent: request.headers.get("traceparent") }),
  ),
  http.get(`${location.origin}/api/mcp-gateway/v1/missing`, () =>
    HttpResponse.json({ errors: [{ code: "not_found", detail: "No such server." }] }, { status: 404 }),
  ),
);
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

function input(overrides: Partial<CreatePlatformInput> = {}): CreatePlatformInput {
  return {
    principal: { id: "usr_1", type: "user", displayName: "Ada" },
    tenant: { id: "ten_1", name: "Acme" },
    module: { slug: "mcp-gateway", name: "MCP Gateway", version: "1.4.0" },
    permissions: ["mcp-gateway.use", "mcp-gateway.approve_servers"],
    toast: () => {},
    ...overrides,
  };
}

describe("createPlatform", () => {
  it("has the members of the contract: principal, tenant, module, permissions, fetch and notifications", () => {
    const platform = createPlatform(input());
    expect(Object.keys(platform)).toEqual([
      "principal",
      "tenant",
      "module",
      "permissions",
      "fetch",
      "notifications",
    ]);
    expect(platform.module).toEqual({ slug: "mcp-gateway", name: "MCP Gateway", version: "1.4.0" });
    expect(platform.tenant).toEqual({ id: "ten_1", name: "Acme" });
    expect(platform.principal).toEqual({ id: "usr_1", type: "user", displayName: "Ada" });
    expect(Object.isFrozen(platform)).toBe(true);
  });

  it("copies only the members of the contract: no email address or token reaches the module", () => {
    const principal = {
      id: "usr_1",
      type: "user" as const,
      displayName: "Ada",
      email: "ada@example.com",
      token: "t",
    };
    const tenant = { id: "ten_1", name: "Acme", secret: "s" };
    const platform = createPlatform(input({ principal, tenant }));
    expect(JSON.stringify(platform)).not.toMatch(/ada@example\.com|"t"|"s"/);
    expect(Object.keys(platform.principal)).toEqual(["id", "type", "displayName"]);
  });

  it("answers tenant-wide permission checks", () => {
    const platform = createPlatform(input());
    expect(platform.permissions.has("mcp-gateway.approve_servers")).toBe(true);
    expect(platform.permissions.has("mcp-gateway.manage")).toBe(false);
  });

  it("copies a list of permissions, but asks permissions given with has on every check", () => {
    const list = ["mcp-gateway.use"];
    const copied = createPlatform(input({ permissions: list }));
    list.push("mcp-gateway.approve_servers");
    expect(copied.permissions.has("mcp-gateway.approve_servers")).toBe(false);
    let granted = new Set(["mcp-gateway.use"]);
    const live = createPlatform(input({ permissions: { has: (permission) => granted.has(permission) } }));
    expect(live.permissions.has("mcp-gateway.approve_servers")).toBe(false);
    granted = new Set(["mcp-gateway.use", "mcp-gateway.approve_servers"]);
    expect(live.permissions.has("mcp-gateway.approve_servers")).toBe(true);
  });

  it("sends requests of the tenant's origin with a traceparent, and throws error answers", async () => {
    const platform = createPlatform(input({ language: "de" }));
    const response = await platform.fetch("/api/mcp-gateway/v1/servers");
    const body: unknown = await response.json();
    expect(body).toMatchObject({ data: [], traceparent: expect.any(String) });
    await expect(platform.fetch("/api/mcp-gateway/v1/missing")).rejects.toMatchObject({
      code: "not_found",
      status: 404,
    });
  });

  it("shows toasts in the host's toaster, neutral by default", () => {
    const toast = vi.fn<(toast: PlatformToast) => void>();
    const platform = createPlatform(input({ toast }));
    platform.notifications.toast({ title: "Saved" });
    platform.notifications.toast({ title: "Failed", description: "Try again", tone: "danger" });
    expect(toast.mock.calls).toEqual([
      [{ title: "Saved", tone: "neutral" }],
      [{ title: "Failed", description: "Try again", tone: "danger" }],
    ]);
  });

  it("builds the host's own platform object with the slug platform", () => {
    expect(
      createPlatform(input({ module: { slug: "platform", name: "Platform", version: "3.2.0" } })).module.slug,
    ).toBe("platform");
  });

  it.each(["MCP", "mcp_gateway", ""])("refuses the slug %j", (slug) => {
    expect(() => createPlatform(input({ module: { slug, name: "X", version: "1.0.0" } }))).toThrow(
      expect.objectContaining({ code: "invalid_config" }),
    );
  });

  it("refuses a language the platform does not speak", () => {
    expect(() => createPlatform(input({ language: "fr" as never }))).toThrow(
      expect.objectContaining({ code: "invalid_config" }),
    );
  });
});
