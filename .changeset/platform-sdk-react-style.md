---
"@fundusstack/platform-sdk": minor
---

The React entry follows policy 07: it is `src/react.ts`, its hooks are in `src/hooks/`, the provider
in `src/providers/`, and every export has its `@param` and `@returns`. The sub-path
`@fundusstack/platform-sdk/react` stays. Breaking: the types `PlatformClientScope`,
`PlatformQueryScope` and `PlatformClientProviderProps` are `IPlatformClientScope`,
`IPlatformQueryScope` and `IPlatformClientProviderProps`. The hooks behave as before; they no longer
use type assertions.
