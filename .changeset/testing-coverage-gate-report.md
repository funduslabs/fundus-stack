---
"@fundusstack/testing": minor
---

**Breaking:** `checkApiCoverage` and `checkContractCoverage` no longer print their report. They
return a `CoverageGate`, `{ passed, report }`, and the caller prints the report (policy § 7.14 (3)):

```ts
const gate = checkContractCoverage({ coverageDirectory });
console.log(gate.report);
if (!gate.passed) process.exitCode = 1;
```

When the contract steps cannot read the outbox, they log the reason to the scenario with Cucumber's
`log` instead of `console.warn`.
