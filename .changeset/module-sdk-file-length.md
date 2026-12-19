---
"@fundusstack/module-sdk": patch
---

Split `createEventStream` and `createTestPlatform` into files of at most 200 lines: the connection and the parsing of
a message of the realtime channel, and the page of the test platform, are files of their own. No change to the public
API or to what they do.
