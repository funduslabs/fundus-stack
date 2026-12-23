/**
 * @file Cucumber configuration of the smoke tests (`pnpm test:smoke`): the scenarios of `features/` tagged
 * `@smoke`, one happy path per capability, for a quick answer during development. They are part of
 * `pnpm test:features` too, which alone proves the whole contract; the coverage gates need that run. `FEATURES`
 * (comma-separated paths or globs) runs only the smoke tests of these features.
 */
import features from "./cucumber.mjs";

export default { ...features, tags: "@smoke" };
