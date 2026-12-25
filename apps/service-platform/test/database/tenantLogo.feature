Feature: The logo of a tenant in PostgreSQL
  The table of the logos is under row-level security like every table with
  tenant data, holds only what the platform drew, and the final deletion of a
  tenant takes its logo along.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"

  Scenario: A transaction sees only the logo of its tenant
    Given the request body sets the logo of "acme" to the file "square.png"
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200
    Given a tenant "globex"
    Then a transaction of tenant "acme" sees 1 logo of tenant "acme"
    And a transaction of tenant "globex" sees 0 logos of tenant "acme"

  @replica
  Scenario: The final deletion of a tenant removes its logo
    Given a fresh installation
    And the service runs on that installation with the deletion period "1s"
    And "olga" is signed in as an operator
    And "olga" created the tenant "initech"
    And the database of that installation holds a logo of tenant "initech"
    And "olga" sets the status of tenant "initech" to "deletion_due"
    And 1500 milliseconds pass
    And "olga" sets the status of tenant "initech" to "being_deleted"
    When every service confirmed in the database of that installation that it deleted the data of tenant "initech"
    Then the database of that installation soon holds no row of tenant "initech"
