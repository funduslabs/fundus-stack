// @vitest-environment node
import { defineModuleTestConfig, MODULE_TESTS } from "@fundusstack/module-sdk/playwright";
import { describe, expect, it } from "vitest";

describe("defineModuleTestConfig", () => {
  it("runs the module tests against the built Storybook served on the port", () => {
    const config = defineModuleTestConfig({ port: 6199 });
    expect(config.testMatch).toBe(MODULE_TESTS);
    expect(config.use?.baseURL).toBe("http://127.0.0.1:6199/");
    expect(config.webServer).toMatchObject({
      command: "vite preview --outDir storybook-static --host 127.0.0.1 --port 6199 --strictPort",
      url: "http://127.0.0.1:6199/",
    });
  });

  it("serves another Storybook folder", () => {
    const config = defineModuleTestConfig({ port: 6199, storybookDir: "dist/storybook" });
    expect(config.webServer).toMatchObject({ command: expect.stringContaining("--outDir dist/storybook ") });
  });
});
