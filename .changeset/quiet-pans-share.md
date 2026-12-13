---
"@funduslabs/testing": patch
---

`saveOpenApiDocument` writes through a temporary file, so parallel Cucumber workers never read a half-written document.
