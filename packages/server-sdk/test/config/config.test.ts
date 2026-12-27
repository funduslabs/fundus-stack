import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { durationSchema, loadFundusConfig, parseDuration } from "@fundusstack/server-sdk/config";

/** Writes a configuration file into a fresh temporary folder and returns its path. */
function writeConfig(text: string): string {
  const path = join(mkdtempSync(join(tmpdir(), "fundus-config-")), "fundus.config.yaml");
  writeFileSync(path, text);
  return path;
}

const schema = z.object({
  name: z.string(),
  password: z.string(),
  codeTtl: durationSchema.prefault("10m"),
});

describe("parseDuration", () => {
  it("converts single and combined units to milliseconds", () => {
    expect(parseDuration("500ms")).toBe(500);
    expect(parseDuration("30s")).toBe(30_000);
    expect(parseDuration("1h30m")).toBe(5_400_000);
    expect(parseDuration("2d")).toBe(172_800_000);
  });

  it("rejects anything else", () => {
    expect(parseDuration("10")).toBeUndefined();
    expect(parseDuration("ten minutes")).toBeUndefined();
    expect(parseDuration("")).toBeUndefined();
  });
});

describe("loadFundusConfig", () => {
  it("reads one section, resolves references and applies defaults", () => {
    const secretPath = writeConfig("s3cret\n");
    const path = writeConfig(
      `platform:\n  name: demo\n  password: "\${file:${secretPath}}"\nother:\n  ignored: true\n`,
    );
    expect(loadFundusConfig({ schema, section: "platform", path, environment: {} })).toEqual({
      isOk: true,
      value: { name: "demo", password: "s3cret", codeTtl: 600_000 },
    });
  });

  it("reads the file named by FUNDUS_CONFIG and environment references", () => {
    const path = writeConfig('platform:\n  name: demo\n  password: "${env:PASSWORD}"\n  codeTtl: 1s\n');
    const config = loadFundusConfig({
      schema,
      section: "platform",
      environment: { FUNDUS_CONFIG: path, PASSWORD: "from-env" },
    });
    expect(config).toEqual({ isOk: true, value: { name: "demo", password: "from-env", codeTtl: 1000 } });
  });

  it("lists every problem with its location", () => {
    const path = writeConfig('platform:\n  password: "${env:MISSING}"\n  codeTtl: soon\n');
    expect(loadFundusConfig({ schema, section: "platform", path, environment: {} })).toMatchObject({
      isOk: false,
      error: {
        code: "invalid_config",
        detail: expect.stringMatching(
          /platform\.password: environment variable MISSING is not set[\s\S]*platform\.name[\s\S]*platform\.codeTtl/,
        ),
      },
    });
  });

  it("refuses a file with only the former name of the section, and names the new one", () => {
    const input = { schema, section: "proxy", formerSection: "gateway", environment: {} };
    const former = writeConfig("gateway:\n  name: demo\n  password: x\n");
    expect(loadFundusConfig({ ...input, path: former })).toEqual({
      isOk: false,
      error: {
        code: "invalid_config",
        detail: `Invalid configuration in ${former}:\n  - gateway: the section is now called proxy.`,
      },
    });
    const both = writeConfig("proxy:\n  name: demo\n  password: x\ngateway:\n  ofAnotherService: true\n");
    expect(loadFundusConfig({ ...input, path: both })).toMatchObject({ isOk: true, value: { name: "demo" } });
  });

  it("fails when the file cannot be read", () => {
    expect(
      loadFundusConfig({ schema, section: "platform", path: "/does/not/exist.yaml", environment: {} }),
    ).toMatchObject({
      isOk: false,
      error: { code: "invalid_config", detail: expect.stringMatching(/cannot be read/) },
    });
  });

  it("fails when the file is no valid YAML", () => {
    const path = writeConfig("platform: [unclosed\n");
    expect(loadFundusConfig({ schema, section: "platform", path, environment: {} })).toMatchObject({
      isOk: false,
      error: { code: "invalid_config", detail: expect.stringMatching(/no valid YAML/) },
    });
  });
});
