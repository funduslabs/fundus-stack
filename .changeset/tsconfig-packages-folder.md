---
"@fundusstack/tsconfig": patch
---

The package moves from `tooling/tsconfig` to `packages/tsconfig` in the
repository, because other repositories extend its configurations. Its name
and its configurations stay the same; consumers change nothing.
