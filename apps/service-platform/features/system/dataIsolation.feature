Feature: Data isolation in PostgreSQL
  The service serves with an application role that owns no table and
  cannot bypass row-level security. Every table with a `tenant_id` forces
  row-level security and keys on `tenant_id` first, and a transaction only
  sees and writes the rows of its tenant (`app.tenant_id`, ADR G-0011 §7.4).

  Scenario: The roles keep the application role under row-level security
    Then the owner role owns every table of the schema "platform"
    And the application role is no superuser and cannot bypass row-level security
    And the application role cannot read the migration records

  Scenario: Tenant tables force row-level security and use composite keys
    Then every table with a tenant_id column forces row-level security with the policy "tenant_isolation"
    And every primary and unique key of a table with a tenant_id column starts with tenant_id

  Scenario: A transaction sees and writes only the rows of its tenant
    # Creating a tenant writes tenant.created, role.created for its three built-in roles
    # and the relationships of admin and member (6 messages); the step adds a relationship.
    Given a tenant "acme"
    And a tenant "globex"
    And the outbox of tenant "acme" holds the relationship "team:tem_{scenario}#member@user:usr_{scenario}"
    Then a transaction of tenant "acme" sees 7 outbox messages of tenant "acme"
    And a transaction of tenant "globex" sees 0 outbox messages of tenant "acme"
    And the application role sees no outbox message outside a tenant transaction
    And a transaction of tenant "globex" cannot write an outbox message of tenant "acme"
