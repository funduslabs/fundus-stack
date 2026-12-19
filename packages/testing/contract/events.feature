@contract
Feature: Contract: state changes declare their events
  Every state change writes an event into the outbox, in the same
  transaction. Each operation that changes state names
  the events it may write in `x-fundus-events`; an empty list states that
  it changes no state of a tenant. That a scenario shows each declared event
  is checked from the feature files: `findScenarioTagProblems` wants a
  scenario tagged `@event:<type>` for it.

  Scenario: Every operation that changes state declares its events
    Then every operation that changes state declares the events it writes
