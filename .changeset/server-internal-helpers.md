---
"@fundusstack/server": minor
---

**Breaking:** `createJsonResponse`, `createRequestFields`, `createValidationError`, `parsePageParameters`
and `rejectUndeclared` and the types `JsonResponseInput` and `ValidationErrorInput` are no longer
exported. Only the package itself used them; `readListPage`, `parseInclude`, `parseSort` and the error
handler still do their work.
