Feature: Data isolation in PostgreSQL
  What the platform adds to the data isolation feature of the contract
  tests (`@fundusstack/testing-sdk`): the owner role owns every
  table and the migration records are out of the application role's
  reach, and a transaction only sees and writes the outbox messages of its
  tenant (`app.tenant_id`).

  Scenario: The roles keep the application role under row-level security
    Then the owner role owns every table of the schema "platform"
    And the application role cannot read the migration records

  Scenario: A transaction sees and writes only the rows of its tenant
    # Creating a tenant writes platform.tenant.created, platform.role.created for its three built-in roles,
    # the relationships of admin, of member and of the services and platform.tenant.ready (8 messages).
    Given a tenant "acme"
    And a tenant "globex"
    Then a transaction of tenant "acme" sees 8 outbox messages of tenant "acme"
    And a transaction of tenant "globex" sees 0 outbox messages of tenant "acme"
    And the application role sees no outbox message outside a tenant transaction
    And a transaction of tenant "globex" cannot write an outbox message of tenant "acme"

  Scenario: Every tenant has a data key of its own, stored only wrapped
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "bob"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.webhook_subscription.created"
    And "bob" subscribed the webhook receiver of tenant "globex" to "platform.webhook_subscription.created"
    Then the tenants "acme, globex" each have a data key of their own
