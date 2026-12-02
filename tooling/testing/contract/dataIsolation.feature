@contract
Feature: Contract: tenants stay apart in PostgreSQL
  The data layer keeps tenants apart, whatever SpiceDB says (ADR G-0011
  §7.4): the service serves with an application role that is no superuser,
  cannot bypass row-level security and owns no table, and neither is any
  role granted to it. Every table of the
  service's schema but the global ones it declares has `tenant_id`, forces
  row-level security with policies that compare the row's `tenant_id`
  with the transaction's (`app.tenant_id`) or are a worker's own switch, keys on `tenant_id` first and references other
  tenant tables with it. A transaction of one tenant sees no row of
  another, and the application role sees none outside a tenant
  transaction. Inspected on the database schema from `Then` steps (ADR
  G-0013 §3.8).

  Background:
    Given the service is ready for the contract tests

  Scenario: The application role cannot get around row-level security
    Then the application role is no superuser, cannot bypass row-level security and owns no table

  Scenario: Every tenant table carries its tenant in rows, keys and policies
    Then every table of the service's schema but its global tables has a tenant_id column
    And every tenant table forces row-level security with a policy
    And every policy of a tenant table binds reads and writes to the tenant of the transaction
    And every primary and unique key of a tenant table is composite and starts with tenant_id
    And every foreign key between tenant tables joins on tenant_id

  Scenario: A transaction sees the rows of its own tenant only
    Then a transaction of another tenant sees no row of any tenant table
    And the application role sees no row of any tenant table outside a tenant transaction
