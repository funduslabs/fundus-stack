import { FundusError } from "@funduslabs/core";
import { describe, expect, it } from "vitest";
import { defineRoutes } from "@funduslabs/module-sdk";
import { isModuleRoutes } from "@funduslabs/module-sdk/host";

describe("defineRoutes", () => {
  it("returns a frozen ModuleRoutes the host recognises, without calling createRoutes", () => {
    let called = false;
    const routes = defineRoutes(() => {
      called = true;
      return [];
    });
    expect(called).toBe(false);
    expect(isModuleRoutes(routes)).toBe(true);
    expect(Object.isFrozen(routes)).toBe(true);
    expect(Object.keys(routes)).toEqual(["createRoutes"]);
  });

  it("does not recognise a look-alike object, e.g. from another copy of the SDK", () => {
    expect(isModuleRoutes({ createRoutes: () => [] })).toBe(false);
    expect(isModuleRoutes(null)).toBe(false);
  });

  it("requires a function", () => {
    expect(() => defineRoutes([] as never)).toThrow(FundusError);
  });
});
