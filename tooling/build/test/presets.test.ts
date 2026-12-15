import { SHARED_SINGLETONS } from "@fundusstack/module-sdk/build";
import { describe, expect, it } from "vitest";

import { type SharedSingletonPackage, defineHostConfig } from "@fundusstack/build";

const ALL = Object.keys(SHARED_SINGLETONS) as SharedSingletonPackage[];

describe("defineHostConfig", () => {
  it("rejects a dev remote that is not a module slug", () => {
    expect(() =>
      defineHostConfig({ devRemotes: { "../admin": "http://localhost:3101" }, optionalSingletons: ALL }),
    ).toThrow(/slug/);
  });
});
