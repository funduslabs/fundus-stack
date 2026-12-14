import { describe, expect, it } from "vitest";

import { federationOptionViolations } from "../src/verify.ts";

describe("federationOptionViolations", () => {
  it("reports every option that differs from the fixed one", () => {
    expect(
      federationOptionViolations(
        { name: "fundus_platform", shared: { react: { requiredVersion: "99.0.0" } }, dts: false },
        { name: "fundus_platform", shared: { react: { requiredVersion: "19.3.1" } }, dts: false },
      ),
    ).toEqual([
      'shared is {"react":{"requiredVersion":"99.0.0"}}, expected {"react":{"requiredVersion":"19.3.1"}}',
    ]);
  });
});
