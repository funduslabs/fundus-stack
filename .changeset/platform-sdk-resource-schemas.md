---
"@fundusstack/platform-sdk": patch
---

Every resource the SDK reads is parsed with a zod schema of its attributes as the OpenAPI document of the platform
describes them, instead of being taken as it comes: an attribute of the wrong type is a malformed answer
(`internal`, `502`), and an attribute the document does not name is dropped. The public API is unchanged.
