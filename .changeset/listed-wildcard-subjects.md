---
"@fundusstack/service-platform": patch
"@fundusstack/platform-sdk": patch
---

`GET /authz/relationships` lists relationships with a wildcard subject (`role:…#<permission>@user:*`) and with an id
that contains `/` (`customer_permission:<tenant>/x-invoices/approve`) instead of answering `500 invalid_response`. The
listing's attributes use the new response-only components `StoredObjectRef` and `StoredSubjectRef`; the request
schemas stay as strict as before.

`@fundusstack/platform-sdk`'s generated types name the two components; both are `string`, as before.
