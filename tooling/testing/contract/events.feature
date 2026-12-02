@contract
Feature: Contract: state changes declare their events
  Every state change emits a `FundusEvent` into the outbox, in the same
  transaction (ADR G-0011 §8.2). Each operation that changes state names
  the events it may write in `x-fundus-events`; an empty list states that
  it changes no state of a tenant. With the `outbox` option the contract
  hooks check after each step whether an operation the step called wrote
  one of its declared events while the step ran, and `checkContractCoverage`
  fails when one that answered `2xx` never did in any step.

  Scenario: Every operation that changes state declares its events
    Then every operation that changes state declares the events it writes
