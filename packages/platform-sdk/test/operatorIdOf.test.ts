import { describe, expect, it } from "vitest";
import { operatorIdOf } from "@fundusstack/platform-sdk";

describe("operatorIdOf", () => {
  it("derives the id the platform gives the operator", async () => {
    expect(await operatorIdOf("olga@example.com")).toBe("00000000-0000-7391-8c15-eaa9c42d2e5f");
  });

  it("ignores the case of the address", async () => {
    expect(await operatorIdOf("Olga@Example.COM")).toBe(await operatorIdOf("olga@example.com"));
  });
});
