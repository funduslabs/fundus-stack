---
"@fundusstack/service-platform": patch
---

The code follows 07 Code style § 7.6 and § 7.7 in its type names: every interface and type of `src/` is named `I<Name>`, and the arguments of a function are `I<Function>Args` or, where several functions share them, a name of their own. Interface properties and arrays are `readonly`, except the state that a request or a cache fills in. No change in behaviour or API.
