---
"@fundusstack/build": patch
---

`defineHostConfig` checks the dev remotes in a helper, the federation check before the build and `installedVersion` read unknown values with `Reflect.get` instead of type assertions, and the dev server's guard and proxy remove headers without assigning to a parameter (07 Code style § 7.7 (5), § 7.9 (1)). The API and its behaviour do not change.
