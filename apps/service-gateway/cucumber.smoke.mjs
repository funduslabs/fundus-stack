/**
 * @file Cucumber configuration of the smoke tests (`pnpm test:smoke`): the scenarios of `features/` tagged
 * `@smoke`. They are part of `pnpm test:features` too, which alone proves the whole contract.
 */
import features from "./cucumber.mjs";

export default { ...features, tags: "@smoke" };
