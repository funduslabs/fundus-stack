import { describe, expect, it } from "vitest";
import * as reference from "@fundusstack/platform-sdk/secrets";
import {
  formatSecretUri,
  isSecretName,
  isSecretPath,
  parseSecretUri,
} from "@fundusstack/platform-sdk/secrets";

describe("secret references", () => {
  it("parses references", () => {
    expect(parseSecretUri("secret://payments/db/DB_PASSWORD")).toEqual({
      folder: "/payments/db",
      name: "DB_PASSWORD",
    });
    expect(parseSecretUri("secret://_TOKEN")).toEqual({ folder: "/", name: "_TOKEN" });
    expect(parseSecretUri("secret://a.b/c-d/e_f/KEY_2")).toEqual({ folder: "/a.b/c-d/e_f", name: "KEY_2" });
  });

  it("rejects anything else", () => {
    for (const text of [
      "",
      "payments/db/DB_PASSWORD",
      "secret:payments/DB_PASSWORD",
      "secret://",
      "secret:///DB_PASSWORD",
      "secret://payments/",
      "secret://payments//DB_PASSWORD",
      "secret://payments/../DB_PASSWORD",
      "secret://./DB_PASSWORD",
      "secret://payments/db_password",
      "secret://payments/1PASSWORD",
      "secret://payments/DB-PASSWORD",
      "secret://pay ments/DB_PASSWORD",
      "secret://payments/DB_PASSWORD?x=1",
      "secret://payments/DB_PASSWORD#x",
      `secret://${"a".repeat(512)}/KEY`,
      `secret://payments/${"A".repeat(129)}`,
      "other://secret/mcp/github#token",
      "${env:TOKEN}",
    ]) {
      expect(parseSecretUri(text)).toBeUndefined();
    }
  });

  it("formats references back to the same text", () => {
    for (const text of ["secret://payments/db/DB_PASSWORD", "secret://TOKEN"]) {
      const uri = parseSecretUri(text);
      expect(uri && formatSecretUri(uri)).toBe(text);
    }
  });

  it("are all the entry for browsers holds", () => {
    expect({ ...reference }).toEqual({ formatSecretUri, isSecretName, isSecretPath, parseSecretUri });
  });

  it("checks names and paths", () => {
    expect(["A", "_", "DB_PASSWORD", "K2", "A".repeat(128)].every(isSecretName)).toBe(true);
    expect(["", "a", "2A", "A-B", "A.B", "A".repeat(129)].some(isSecretName)).toBe(false);
    expect(["/", "/a", "/a/b.c/d-e_f", `/${"a".repeat(511)}`].every(isSecretPath)).toBe(true);
    expect(
      [
        "",
        "a",
        "a/b",
        "/a/",
        "//",
        "/a//b",
        "/.",
        "/..",
        "/a/../b",
        "/a b",
        "/ä",
        `/${"a".repeat(512)}`,
      ].some(isSecretPath),
    ).toBe(false);
  });
});
