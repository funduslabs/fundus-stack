Feature: Outbox
  State changes write their events and SpiceDB relationship changes into
  the outbox in their own transaction. The outbox dispatcher of every
  replica claims pending messages, so each is worked off once, and writes
  the relationships to SpiceDB. Until an operation writes relationships,
  the messages are written the way `withTenantTransaction` does.

  Scenario: A relationship write in the outbox reaches SpiceDB
    Given a tenant "acme"
    And the outbox of tenant "acme" holds the relationship "team:tem_{scenario}#member@user:usr_{scenario}"
    Then SpiceDB has the relationship "team:tem_{scenario}#member@user:usr_{scenario}"
    And the outbox message "{outboxMessage}" is processed after 1 attempt

  Scenario: Replicas work off each outbox message once
    Given an empty database
    And a tenant "acme"
    When 3 replicas of the service start on that database at the same time
    Then every replica becomes ready
    Given the outbox of tenant "acme" holds 30 relationships
    Then all 30 outbox messages are processed after one attempt each
    And SpiceDB has the relationship "team:tem_{scenario}_29#member@user:usr_{scenario}"
