---
"@fundusstack/testing": patch
---

`findFreePort` hands out ports from 20000 to 32767, below the ephemeral ranges of Linux and macOS, and claims each for
the process in a file under the temporary folder, so neither the operating system (for a `listen(0)`, a connection or a
published container port) nor another call or test process gets the port before the caller binds it. A port it returned
from the ephemeral range could go to another server first, which then answered the caller's requests.
