---
"@fundusstack/module-sdk": minor
---

`createPlatform` of `/host` also takes the permissions as an object with `has`, which the platform object asks on
every check, so it follows a change of the user's permissions; a list is still copied. `/host` exports
`SDK_VERSION`, the version of the platform the host runs, for `createPluginRegistry({ platformVersion })`.
