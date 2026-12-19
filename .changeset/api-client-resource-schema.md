---
"@fundusstack/api-client": minor
---

**Breaking:** `toResource` and `readResource` parse a resource with a zod schema instead of asserting its type.
`IResourceReading` is generic, `IResourceReading<TResource>`, and has a new member `schema: z.ZodType<TResource>`,
the schema of the resource: its attributes with `id`. Callers drop the type argument and pass a schema in the
reading: `toResource(value, { operation, type: "servers", schema: serverSchema })`. Attributes the schema does not
name are dropped, and a resource that does not match its schema is `internal` (`502`) like any malformed answer.
`zod` is a dependency now.
