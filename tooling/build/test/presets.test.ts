import { SHARED_SINGLETONS } from "@fundusstack/module-sdk/build";
import { describe, expect, it } from "vitest";

import { type ISharedSingletonPackage, defineHostConfig } from "@fundusstack/build";

const ALL = Object.keys(SHARED_SINGLETONS) as ISharedSingletonPackage[];

describe("defineHostConfig", () => {
  it("rejects a dev remote that is not a module slug", () => {
    expect(
      defineHostConfig({ devRemotes: { "../admin": "http://localhost:3101" }, optionalSingletons: ALL }),
    ).toMatchObject({
      isOk: false,
      error: { code: "invalid_config", detail: expect.stringMatching(/slug/) },
    });
  });

  it("rejects a dev remote that is not a URL", () => {
    expect(defineHostConfig({ devRemotes: { admin: "not a url" }, optionalSingletons: ALL })).toMatchObject({
      isOk: false,
      error: { code: "invalid_config", detail: "The dev remote of admin is not a URL." },
    });
  });
});
