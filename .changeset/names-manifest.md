---
"@fundusstack/manifest": minor
"@fundusstack/testing": patch
"@fundusstack/service-platform": patch
---

Breaking for `@fundusstack/manifest`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported type is named `I<Name>` (`IFundusManifest`, `IParsedManifest`, `IManifestIssue`, `ILocalizedText`, …); `FundusManifestInput`, the manifest as a product writes it, is `IFundusManifestSource`. `IManifestNotification` and `IManifestPermission` are `z.infer` of their schemas, and the constants are in UPPER_SNAKE_CASE. `testing` and the platform follow the renames.
