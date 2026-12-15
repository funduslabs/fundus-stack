---
"@fundusstack/testing": minor
---

**Breaking:** the contract features move from the package's `contract/`
folder into `src/contract/features/` and are exported as
`@fundusstack/testing/contract/<feature>.feature`. The package moves from
`tooling/testing` to `packages/testing` in the repository; its name stays.

Migrate a service's Cucumber configuration once, together with the move to
`@fundusstack`: resolve the features through the package's `exports` instead
of a path into `node_modules`, for example in `cucumber.mjs`:

```js
import { fileURLToPath } from "node:url";

const CONTRACT_FEATURES = ["authentication", "dataIsolation", "events", "manifest", "system"];

export default {
  paths: [
    "features/**/*.feature",
    ...CONTRACT_FEATURES.map((name) =>
      fileURLToPath(import.meta.resolve(`@fundusstack/testing/contract/${name}.feature`)),
    ),
  ],
};
```

A path such as `node_modules/@fundusstack/testing/contract/system.feature`
no longer exists.
