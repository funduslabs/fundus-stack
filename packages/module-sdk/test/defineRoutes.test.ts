import { FundusError } from "@funduslabs/core";
import { describe, expect, it } from "vitest";
import { defineRoutes } from "@funduslabs/module-sdk";
import { isModuleRoutes } from "@funduslabs/module-sdk/host";

const translations = { en: { title: "Servers" }, de: () => Promise.resolve({ title: "Server" }) };

describe("defineRoutes", () => {
  it("returns a frozen ModuleRoutes the host recognises, without calling createRoutes", () => {
    let called = false;
    const routes = defineRoutes(
      () => {
        called = true;
        return [];
      },
      { translations },
    );
    expect(called).toBe(false);
    expect(isModuleRoutes(routes)).toBe(true);
    expect(Object.isFrozen(routes)).toBe(true);
    expect(Object.isFrozen(routes.translations)).toBe(true);
  });

  it("does not recognise a look-alike object, e.g. from another copy of the SDK", () => {
    expect(isModuleRoutes({ createRoutes: () => [], translations })).toBe(false);
    expect(isModuleRoutes(null)).toBe(false);
  });

  it("requires English and German translations", () => {
    expect(() => defineRoutes(() => [], { translations: { en: {} } as never })).toThrow(
      new FundusError("invalid_config", 'defineRoutes needs the translations in "de".'),
    );
    expect(() => defineRoutes(() => [], undefined as never)).toThrow(FundusError);
  });

  it("requires a function", () => {
    expect(() => defineRoutes([] as never, { translations })).toThrow(FundusError);
  });
});
