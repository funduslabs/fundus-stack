---
"@fundusstack/module-sdk": minor
---

Module tests of `defineModuleTestConfig` no longer use a server that already listens on their port, which may serve the Storybook of another checkout: they fail and say so. `FUNDUS_REUSE_TEST_SERVER=1` allows it.
