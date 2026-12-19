---
"@fundusstack/testing": minor
---

The contract feature `moduleBoundaries` and the option `modules` (`IContractModules`) are gone. That no internal module reaches into another is now checked by lint: `fundus/no-module-import` for imports and the new `fundus/no-foreign-table` for table names in a module's strings, with the tables read from the service's `migrations/*.sql`.
