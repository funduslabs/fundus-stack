import { describe, expect, it, vi } from "vitest";
import type { PlatformToast } from "../interfaces/Platform.ts";
import type { PlatformEventStream } from "./createEventStream.ts";
import { createPlatform, type CreatePlatformInput } from "./createPlatform.ts";

const events: PlatformEventStream = { subscribe: () => () => {}, close: () => {} };

function input(overrides: Partial<CreatePlatformInput> = {}): CreatePlatformInput {
  return {
    principal: { id: "usr_1", type: "user", displayName: "Ada" },
    tenant: { id: "ten_1", name: "Acme" },
    product: { slug: "mcp-gateway", version: "1.4.0" },
    permissions: ["mcp_gateway.use", "mcp_gateway.approve_servers"],
    language: "de",
    translations: {
      en: { greeting: "Hello {{name}}", servers: { title: "Servers", empty: "No servers yet" } },
      de: () =>
        Promise.resolve({
          default: {
            greeting: "Hallo {{name}}",
            items_one: "{{count}} Eintrag",
            items_other: "{{count}} Einträge",
            servers: { title: "Server" },
          },
        }),
    },
    events,
    toast: () => {},
    ...overrides,
  };
}

describe("createPlatform", () => {
  it("binds product, tenant and principal, and derives the namespace", async () => {
    const platform = await createPlatform(input());
    expect(platform.product).toEqual({ slug: "mcp-gateway", namespace: "mcp_gateway", version: "1.4.0" });
    expect(platform.tenant).toEqual({ id: "ten_1", name: "Acme" });
    expect(platform.principal).toEqual({ id: "usr_1", type: "user", displayName: "Ada" });
    expect(Object.isFrozen(platform)).toBe(true);
  });

  it("copies only the members of the contract: no email address or token reaches the module", async () => {
    const principal = {
      id: "usr_1",
      type: "user" as const,
      displayName: "Ada",
      email: "ada@example.com",
      token: "t",
    };
    const tenant = { id: "ten_1", name: "Acme", secret: "s" };
    const platform = await createPlatform(input({ principal, tenant }));
    expect(JSON.stringify(platform)).not.toMatch(/ada@example\.com|"t"|"s"/);
    expect(Object.keys(platform.principal)).toEqual(["id", "type", "displayName"]);
  });

  it("answers tenant-wide permission checks", async () => {
    const platform = await createPlatform(input());
    expect(platform.permissions.has("mcp_gateway.approve_servers")).toBe(true);
    expect(platform.permissions.has("mcp_gateway.manage")).toBe(false);
  });

  it("translates in the namespace of the product, with English as the fallback", async () => {
    const { i18n } = await createPlatform(input());
    expect(i18n.language).toBe("de");
    expect(i18n.t("greeting", { name: "Ada" })).toBe("Hallo Ada");
    expect(i18n.t("servers.title")).toBe("Server");
    expect(i18n.t("servers.empty")).toBe("No servers yet");
    expect(i18n.t("greeting", { name: "<b>" })).toBe("Hallo <b>");
    // A placeholder named like an i18next option does not change the language or namespace.
    expect(i18n.t("greeting", { name: "Ada", lng: "en", ns: "other" })).toBe("Hallo Ada");
    expect(i18n.t("items", { count: 1 })).toBe("1 Eintrag");
    expect(i18n.t("items", { count: 2 })).toBe("2 Einträge");
  });

  it("formats dates, numbers and relative times in the user's language", async () => {
    const { i18n } = await createPlatform(input());
    expect(i18n.formatNumber(1234.5)).toBe("1.234,5");
    expect(i18n.formatDate("2026-12-01T12:00:00.000Z", { dateStyle: "long", timeZone: "UTC" })).toBe(
      "1. Dezember 2026",
    );
    const now = new Date("2026-12-01T12:00:00.000Z");
    expect(i18n.formatRelativeTime(new Date("2026-11-30T12:00:00.000Z"), now)).toBe("gestern");
    expect(i18n.formatRelativeTime(new Date("2026-12-01T12:03:00.000Z"), now)).toBe("in 3 Minuten");
    const english = (await createPlatform(input({ language: "en" }))).i18n;
    expect(english.formatRelativeTime(new Date("2026-12-01T11:59:30.000Z"), now)).toBe("30 seconds ago");
  });

  it("shows toasts in the host's toaster, neutral by default", async () => {
    const toast = vi.fn<(toast: PlatformToast) => void>();
    const platform = await createPlatform(input({ toast }));
    platform.notifications.toast({ title: "Saved" });
    platform.notifications.toast({ title: "Failed", description: "Try again", tone: "danger" });
    expect(toast.mock.calls).toEqual([
      [{ title: "Saved", tone: "neutral" }],
      [{ title: "Failed", description: "Try again", tone: "danger" }],
    ]);
  });

  it.each(["platform", "MCP", "mcp_gateway", ""])("refuses the slug %j", async (slug) => {
    await expect(createPlatform(input({ product: { slug, version: "1.0.0" } }))).rejects.toMatchObject({
      code: "invalid_config",
    });
  });

  it("refuses a language the platform does not speak", async () => {
    await expect(createPlatform(input({ language: "fr" as never }))).rejects.toMatchObject({
      code: "invalid_config",
    });
  });

  it("refuses translations that are not objects", async () => {
    await expect(
      createPlatform(input({ translations: { en: {}, de: () => Promise.resolve("x" as never) } })),
    ).rejects.toMatchObject({ code: "invalid_config" });
  });
});
