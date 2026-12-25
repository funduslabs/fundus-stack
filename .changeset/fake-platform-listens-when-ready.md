---
"@fundusstack/testing": patch
---

`startFakePlatform` listens only once the fake platform can answer. A request that came earlier, such as from a service of
another test run that still knew the port, ended the test process with `Cannot access 'state' before initialization`.
