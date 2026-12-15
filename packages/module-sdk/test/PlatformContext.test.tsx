import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useLanguage, usePlatform, useTheme } from "@fundusstack/module-sdk";
import { createTestPlatform, TestPlatformProvider } from "@fundusstack/module-sdk/testing";

/** The module brings its own texts, in every language. */
const GREETINGS = { en: "Hello", de: "Hallo" } as const;

function Greeting() {
  const { principal, permissions } = usePlatform();
  const language = useLanguage();
  const theme = useTheme();
  return (
    <p>
      {`${GREETINGS[language]} ${principal.displayName} (${theme})`}
      {permissions.has("sample.approve") ? " (approver)" : ""}
    </p>
  );
}

describe("usePlatform", () => {
  it("fails outside the host or a test provider", () => {
    expect(() => renderHook(() => usePlatform())).toThrow(/usePlatform\(\) needs the platform/);
    expect(() => renderHook(() => useLanguage())).toThrow(/need the platform/);
  });

  it("gives components the platform of the provider", () => {
    render(
      <TestPlatformProvider language="de" theme="dark" permissions={["sample.approve"]}>
        <Greeting />
      </TestPlatformProvider>,
    );
    expect(screen.getByText("Hallo Test User (dark) (approver)")).toBeDefined();
  });
});

describe("useLanguage and useTheme", () => {
  it("show the new language and theme without a reload", () => {
    const test = createTestPlatform();
    render(
      <TestPlatformProvider platform={test}>
        <Greeting />
      </TestPlatformProvider>,
    );
    expect(screen.getByText("Hello Test User (light)")).toBeDefined();
    act(() => test.setLanguage("de"));
    expect(screen.getByText("Hallo Test User (light)")).toBeDefined();
    act(() => test.setTheme("dark"));
    expect(screen.getByText("Hallo Test User (dark)")).toBeDefined();
  });
});

describe("createTestPlatform", () => {
  it("answers fetch with the test's handler and records the requests", async () => {
    const test = createTestPlatform({
      fetch: (request) => Response.json({ path: new URL(request.url).pathname }),
    });
    const response = await test.platform.fetch("/api/sample/v1/items");
    expect(await response.json()).toEqual({ path: "/api/sample/v1/items" });
    expect(test.requests.map((request) => new URL(request.url).pathname)).toEqual(["/api/sample/v1/items"]);
  });

  it("applies the host's fetch rules", async () => {
    const test = createTestPlatform({ fetch: () => new Response(null, { status: 404 }) });
    await expect(test.platform.fetch("https://evil.example/")).rejects.toMatchObject({ code: "forbidden" });
    await expect(test.platform.fetch("/api/sample/v1/items")).rejects.toMatchObject({ code: "not_found" });
  });

  it("fills emitted server events in for the test tenant", () => {
    const test = createTestPlatform({ tenant: { id: "ten_x" }, module: { slug: "x-notes" } });
    expect(test.platform.module).toEqual({ slug: "x-notes", name: "Sample", version: "1.0.0" });
    expect(test.emit({ type: "sample.item.created", data: { id: "itm_1" } })).toMatchObject({
      type: "sample.item.created",
      tenantId: "ten_x",
      data: { id: "itm_1" },
    });
  });
});
