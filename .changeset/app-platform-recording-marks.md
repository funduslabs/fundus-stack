---
"@fundusstack/app-platform": minor
---

Pages and dialogs are marked for recordings of the screen: only fixed texts of the console stay readable, and pages with secrets, certificates or sign-in data are never recorded. The announcement of a page says whether it may be recorded (`isRecordable`); an unknown address and the modules of customers never may. Nothing is recorded without a module that does so.
