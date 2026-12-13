import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useEvents, usePlatform } from "@funduslabs/module-sdk";
import { createTestPlatform, TestPlatformProvider } from "@funduslabs/module-sdk/testing";

function Greeting() {
  const { i18n, principal, permissions } = usePlatform();
  return (
    <p>
      {i18n.t("greeting", { name: principal.displayName })}
      {permissions.has("sample.approve") ? " (approver)" : ""}
    </p>
  );
}

function Counter() {
  const { notifications } = usePlatform();
  useEvents("sample.*", (event) => notifications.toast({ title: event.type }));
  return null;
}

describe("usePlatform", () => {
  it("fails outside the host or a test provider", () => {
    expect(() => renderHook(() => usePlatform())).toThrow(/usePlatform\(\) needs the platform/);
  });

  it("gives components the platform of the provider", () => {
    render(
      <TestPlatformProvider
        language="de"
        permissions={["sample.approve"]}
        translations={{ en: { greeting: "Hello {{name}}" }, de: { greeting: "Hallo {{name}}" } }}
      >
        <Greeting />
      </TestPlatformProvider>,
    );
    expect(screen.getByText("Hallo Test User (approver)")).toBeDefined();
  });
});

describe("useEvents", () => {
  it("delivers emitted events while mounted, always to the latest handler", () => {
    const test = createTestPlatform();
    const view = render(
      <TestPlatformProvider platform={test.platform}>
        <Counter />
      </TestPlatformProvider>,
    );
    act(() => {
      test.emit({ type: "sample.item_created" });
      test.emit({ type: "other.item_created" });
    });
    view.rerender(
      <TestPlatformProvider platform={test.platform}>
        <Counter />
      </TestPlatformProvider>,
    );
    act(() => void test.emit({ type: "sample.item_deleted" }));
    view.unmount();
    act(() => void test.emit({ type: "sample.item_updated" }));
    expect(test.toasts).toEqual([
      { title: "sample.item_created", tone: "neutral" },
      { title: "sample.item_deleted", tone: "neutral" },
    ]);
  });

  it("resubscribes when the provider gets another platform", () => {
    const first = createTestPlatform();
    const second = createTestPlatform();
    const view = render(
      <TestPlatformProvider platform={first.platform}>
        <Counter />
      </TestPlatformProvider>,
    );
    view.rerender(
      <TestPlatformProvider platform={second.platform}>
        <Counter />
      </TestPlatformProvider>,
    );
    act(() => {
      first.emit({ type: "sample.item_created" });
      second.emit({ type: "sample.item_deleted" });
    });
    expect(first.toasts).toEqual([]);
    expect(second.toasts).toEqual([{ title: "sample.item_deleted", tone: "neutral" }]);
  });

  it("refuses a type that is not an event type or a wildcard", () => {
    expect(() =>
      renderHook(() => useEvents("*", () => {}), {
        wrapper: ({ children }) => <TestPlatformProvider>{children}</TestPlatformProvider>,
      }),
    ).toThrow(/useEvents takes one event type/);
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
    const test = createTestPlatform();
    await expect(test.platform.fetch("https://evil.example/")).rejects.toMatchObject({ code: "forbidden" });
    await expect(test.platform.fetch("/api/sample/v1/items")).rejects.toMatchObject({ code: "not_found" });
  });

  it("does not deliver events of another tenant", () => {
    const test = createTestPlatform();
    render(
      <TestPlatformProvider platform={test.platform}>
        <Counter />
      </TestPlatformProvider>,
    );
    act(() => void test.emit({ type: "sample.item_created", tenantId: "ten_other" }));
    expect(test.toasts).toEqual([]);
  });

  it("fills emitted events in for the test tenant", () => {
    const test = createTestPlatform({ tenant: { id: "ten_x" } });
    expect(test.emit({ type: "sample.item_created", data: { id: "itm_1" } })).toMatchObject({
      type: "sample.item_created",
      tenantId: "ten_x",
      source: "fundus-sample",
      data: { id: "itm_1" },
    });
  });
});
