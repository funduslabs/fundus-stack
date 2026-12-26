---
"@fundusstack/testing-sdk": minor
---

`findScenarioTagProblems` and `checkApiCoverage` no longer ask for a scenario of a documented `429`: the gateway answers it in front of every operation, so the scenarios of its rate limits prove it once. A scenario may still carry the tag of a documented `429`.
