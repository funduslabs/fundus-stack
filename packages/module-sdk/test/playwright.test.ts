// @vitest-environment node
import { defineModuleTestConfig, MODULE_TESTS } from "@fundusstack/module-sdk/playwright";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
});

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

  it("tests a server that is already there only when the developer opts in", () => {
    vi.stubEnv("CI", "");
    vi.stubEnv("FUNDUS_REUSE_TEST_SERVER", undefined);
    expect(defineModuleTestConfig({ port: 6199 }).webServer).toMatchObject({ reuseExistingServer: false });
    vi.stubEnv("FUNDUS_REUSE_TEST_SERVER", "1");
    expect(defineModuleTestConfig({ port: 6199 }).webServer).toMatchObject({ reuseExistingServer: true });
  });

  it("serves another Storybook folder", () => {
    const config = defineModuleTestConfig({ port: 6199, storybookDir: "dist/storybook" });
    expect(config.webServer).toMatchObject({ command: expect.stringContaining("--outDir dist/storybook ") });
  });
});
