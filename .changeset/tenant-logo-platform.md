---
"@fundusstack/service-platform": minor
---

Every tenant can have a logo: `GET /organization/logo` reads it, `PATCH /organization/logo` sets, changes or removes it. The
platform accepts PNG, JPEG and WebP, never keeps or serves the uploaded file, and stores a small PNG that a child process with an
empty environment, no access to files and limited memory and time draws from it. The memory limit of the chart rises to 768 MiB for
this conversion. The way back to an earlier version is in the README.
