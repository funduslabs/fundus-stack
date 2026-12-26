import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { z } from "zod";
import {
  createFileKeyManagement as createFileKeyManagementResult,
  createKeyManagement as createKeyManagementResult,
  generateDataKey,
  keyManagementSchema,
} from "@fundusstack/server-sdk/secrets";
import { describeDataKeys } from "./dataKeysSuite.ts";
import { unwrapped, valueOf } from "./support/unwrapped.ts";

/** `createFileKeyManagement` of the package, giving its value and throwing its error. */
const createFileKeyManagement = unwrapped(createFileKeyManagementResult);

/** `createKeyManagement` of the package, giving its value and throwing its error. */
const createKeyManagement = unwrapped(createKeyManagementResult);

const directory = mkdtempSync(join(tmpdir(), "fundus-master-keys-"));
const keyFile = (name: string): string => {
  const path = join(directory, name);
  writeFileSync(path, `${generateDataKey()}\n`);
  return path;
};
const first = keyFile("k1");
const second = keyFile("k2");

afterAll(() => rmSync(directory, { recursive: true, force: true }));

describeDataKeys("a master key file", () => ({
  create: () => valueOf(createFileKeyManagementResult({ active: "k1", keys: { k1: first } })),
  rotateMasterKey: async () =>
    valueOf(createFileKeyManagementResult({ active: "k2", keys: { k1: first, k2: second } })),
}));

describe("key management configuration", () => {
  it("accepts a file and a transit section and creates from them", () => {
    const file = keyManagementSchema.parse({ type: "file", active: "k1", keys: { k1: first } });
    expect(createKeyManagement(file)).toBeDefined();
    const transit = keyManagementSchema.parse({
      type: "transit",
      address: "https://openbao:8200",
      key: "fundus",
      tokenFile: "/var/run/token",
    });
    expect(transit).toMatchObject({ mount: "transit" });
    expect(createKeyManagement(transit)).toBeDefined();
  });

  it("rejects an unknown active key and not exactly one token", () => {
    const issues = (input: unknown) =>
      z.prettifyError(keyManagementSchema.safeParse(input).error as z.ZodError);
    expect(issues({ type: "file", active: "k9", keys: { k1: first } })).toMatch(/one of the keys/);
    const transit = { type: "transit", address: "https://openbao:8200", key: "fundus" };
    expect(issues(transit)).toMatch(/token or tokenFile/);
    expect(issues({ ...transit, token: "a", tokenFile: "/b" })).toMatch(/token or tokenFile/);
  });

  it("fails for a key file that is missing or does not hold 32 bytes", () => {
    const create = (path: string) => () => createFileKeyManagement({ active: "k1", keys: { k1: path } });
    expect(create(join(directory, "absent"))).toThrow(/cannot be read/);
    const short = join(directory, "short");
    writeFileSync(short, "c2hvcnQ=");
    expect(create(short)).toThrow(/base64 of 32 bytes/);
  });
});
