---
"@fundusstack/platform-sdk": minor
---

`createRequireFeature(features)` refuses the features a service declares as off in demos: `403` `feature_off_in_demo` in a
demo, `503` `demo_mode_unknown` when the platform does not say whether it is one. The client has `demoMode.get()`.
