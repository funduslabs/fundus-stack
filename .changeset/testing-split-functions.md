---
"@fundusstack/testing": patch
---

Split the long and complex functions of the fake platform, the fake secret provider, the coverage gate, the
containers and the step definitions, and replace the type assertions with type guards, `Reflect.get` and zod. No
change to the public API or the step texts. The answers of Mailpit's search and message API are parsed with zod, so
an answer without the fields the steps read fails with a `ZodError`.
