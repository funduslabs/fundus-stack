import type { WriteTestConfigInput } from "../interfaces/WriteTestConfigInput.ts";
import { testServiceKey } from "../service/testServiceKey.ts";

/**
 * The settings of a test platform with demos: the service `demo` with two
 * keys, as while one replaces the other, the product `notes` in every demo,
 * an address for questions about features that are off, and a deletion period of one second.
 */
export function demoServiceSettings(): NonNullable<WriteTestConfigInput["settings"]> {
  return [
    {
      path: ["platform", "demos"],
      value: {
        products: ["notes"],
        contactUrl: "https://example.com/contact",
        service: {
          slug: "demo",
          jwks: { keys: [testServiceKey("demo").publicJwk, testServiceKey("demo-next").publicJwk] },
        },
      },
    },
    { path: ["platform", "durations", "deletionPeriod"], value: "1s" },
  ];
}
