---
"@fundusstack/authz": minor
"@fundusstack/testing": patch
"@fundusstack/service-platform": patch
---

Breaking for `@fundusstack/authz`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IRelationship`, `IConsistency`, `ISpiceDbContext`, …); the arguments of a function are `I<Function>Args` (`CheckPermissionInput` → `ICheckPermissionArgs`, `LookupResourcesInput` → `ILookupResourcesArgs`, `SchemaInput` → `IComposeSchemaArgs`, …); the shared arguments of writing and deleting are `IRelationshipWrite` and `IRelationshipDeletion`. `StoredRelationship` is gone: use `IRelationship`. `CheckPermissionResult.allowed` is `isAllowed`. The platform and `testing` follow the renames.
