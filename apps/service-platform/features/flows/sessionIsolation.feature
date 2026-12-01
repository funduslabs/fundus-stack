Feature: Sessions stay with their tenant
  A session belongs to the tenant it was signed in to: its cookie is
  host-only, and a session of tenant A sent to tenant B is not found there
  and so is `401`. Operator sessions work only on the base host, and a
  sign-in started on one tenant cannot be continued on another.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"

  Scenario: The session of one tenant is rejected by another
    Given "alice" takes the cookies of tenant "acme" to tenant "globex"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "globex"
    Then the response status is 401
    And the response is the error "unauthenticated"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200

  Scenario: A sign-in started on one tenant is not found on another
    Given I started a sign-in of "alice" to tenant "acme"
    When I send GET "/api/platform/v1/auth/sign-ins/{signIn}" to tenant "globex"
    Then the response status is 404

  Scenario: An operator session does not authenticate on a tenant host
    Given "olga" is signed in as an operator
    And "olga" takes the cookies of the base host to tenant "acme"
    When "olga" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401

  Scenario: A user session does not reach the operator operations
    Given the request header "Host" is "platform.test"
    When "alice" sends GET "/api/platform/v1/tenants"
    Then the response status is 401
