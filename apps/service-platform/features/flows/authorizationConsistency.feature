Feature: Consistency of permission checks
  Every relationship write of the platform returns a ZedToken, which it
  stores with its user, team, service account or role. A check of one of
  them asks SpiceDB for an answer at least as fresh as that token, or as the
  token of the tenant's last membership change when that came later, and is
  fully consistent only when neither token is stored. A membership change,
  such as a role that loses a permission, is part of every check from the
  very next request on. The counter `fundus_authz_checks_total` shows the
  consistency of each check.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And I remember the Prometheus metric "fundus_authz_checks_total" with the labels "check=resource,consistency=full" as "full"
    And I remember the Prometheus metric "fundus_authz_checks_total" with the labels "check=resource,consistency=at_least_as_fresh" as "fresh"

  Scenario: A check of a user uses a stored ZedToken instead of full consistency
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 200
    And the Prometheus metric "fundus_authz_checks_total" with the labels "check=resource,consistency=at_least_as_fresh" grew by 1 since "fresh"
    And the Prometheus metric "fundus_authz_checks_total" with the labels "check=resource,consistency=full" grew by 0 since "full"

  Scenario: A user created right before is found in the very next request
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "carol.{scenario}@mail.test", "displayName": "Carol" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    And the response status is 201
    And I remember the response value "/data/id" as "carolId"
    When "bob" sends GET "/api/platform/v1/organization/users/{carolId}" to tenant "acme"
    Then the response status is 200
    And the Prometheus metric "fundus_authz_checks_total" with the labels "check=resource,consistency=full" grew by 0 since "full"

  Scenario: A revoked right is gone in the very next request
    Given I remember the member role of "acme" as "memberRole"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{memberRole}", "relationships": { "permissions": { "data": [] } } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/roles/{memberRole}" to tenant "acme"
    And the response status is 200
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the Prometheus metric "fundus_authz_checks_total" with the labels "check=resource,consistency=at_least_as_fresh" grew by 1 since "fresh"
    And the Prometheus metric "fundus_authz_checks_total" with the labels "check=resource,consistency=full" grew by 0 since "full"
