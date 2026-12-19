Feature: Outbox
  State changes write their events and SpiceDB relationship changes into
  the outbox in their own transaction. The outbox dispatcher of every
  replica claims pending messages, so each is worked off once, and writes
  the relationships to SpiceDB. The replica scenario writes its messages
  the way `withTenantTransaction` does, to have many at once in a database
  only the replicas serve.

  Scenario: A relationship write in the outbox reaches SpiceDB
    Given an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    And I remember the response value "/data/id" as "aliceId"
    Then the organization "acme" lists the relationship "tenant:{acme.id}#member@user:{aliceId}"

  Scenario: Every message of a state change is worked off once
    Given an organization "acme" with the owner "alice"
    And "alice" created the team "platform" in "acme"
    Then the organization "acme" lists the relationship "team:{platform.id}#tenant@tenant:{acme.id}"
    And every outbox message of tenant "acme" is processed after one attempt
