import { createPlatformRuntime, limitedSupportRequest } from "@fundusstack/module-sdk/host";
import { createTestPlatform } from "@fundusstack/module-sdk/fakes";
import { describe, expect, it, vi } from "vitest";

describe("the help of the runtime", () => {
  it("has the contact link of the installation, and none by default", () => {
    const page = { language: "en", theme: "light" } as const;
    const contactUrl = "mailto:it-help@example.com";
    expect(createPlatformRuntime({ ...page, supportUrl: contactUrl }).support.contactUrl).toBe(contactUrl);
    expect(createPlatformRuntime(page).support.contactUrl).toBeUndefined();
    expect(createTestPlatform({ supportUrl: contactUrl }).runtime.support.contactUrl).toBe(contactUrl);
  });

  it("tells every listener when the dialog opens and closes", () => {
    const { support } = createTestPlatform().runtime;
    const listener = vi.fn<() => void>();
    const unsubscribe = support.subscribe(listener);
    support.close();
    expect(listener).not.toHaveBeenCalled();
    support.open({ subject: "Import failed" });
    expect(support.get()).toEqual({ subject: "Import failed" });
    support.close();
    expect(support.get()).toBeUndefined();
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    support.open({});
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe("limitedSupportRequest", () => {
  it("drops empty texts and cuts long ones", () => {
    expect(limitedSupportRequest({ subject: "  ", message: undefined })).toEqual({});
    const { subject, message } = limitedSupportRequest({
      subject: "s".repeat(500),
      message: ` ${"m".repeat(5000)}`,
    });
    expect(subject).toHaveLength(200);
    expect(message).toHaveLength(2000);
  });
});
