---
"@fundusstack/platform-sdk": minor
"@fundusstack/events-server": patch
"@fundusstack/testing": patch
"@fundusstack/app-platform": patch
---

Breaking for `@fundusstack/platform-sdk`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IPlatformClient`, `IRelationship`, `IModule`, …); the arguments of a function are `I<Function>Args`, those of the resources' `create` and `update` named after the operation (`CreateCustomerServiceInput` → `ICreateCustomerServiceArgs`, `UpdateNotificationInput` → `IUpdateNotificationArgs`, …); arguments several functions share have names of their own (`PageSizeInput` → `IPageSize`, `ReceiverOptions` → `IReceiver`). The types of the OpenAPI document are conditional types over `components`, and aliases of other interfaces are interfaces extending them. Constants are in UPPER_SNAKE_CASE. The React entry and the generated types are unchanged. The boolean attributes of the API (`enabled`, `read`, `includeSubteams`) follow with the API. The other packages and the host follow the renames.
