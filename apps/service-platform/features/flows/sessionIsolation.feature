Feature: Sessions stay with their tenant
  A session belongs to the tenant it was signed in to: its cookie is
  host-only, and a session of tenant A sent to tenant B is not found there
  and so is `401`. Operator sessions work only on the operator address, and a
  sign-in started on one tenant cannot be continued on another.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"

  @smoke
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
    Then the resource of the other organization is not found

  Scenario Outline: A sign-in started on one tenant cannot be continued on another
    Given I started a sign-in of "alice" to tenant "acme"
    And the request body is:
      """
      <body>
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/<action>" to tenant "globex"
    Then the resource of the other organization is not found

    Examples:
      | action            | body                                                                   |
      | verify-email-code | { "data": { "type": "sign-in-codes", "attributes": { "code": "123456" } } } |
      | enroll-mfa        | { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }    |
      | verify-mfa        | { "data": { "type": "mfa-codes", "attributes": { "code": "123456" } } }     |

  Scenario: A sign-in started on one tenant sends no code on another
    Given I started a sign-in of "alice" to tenant "acme"
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/resend-code" to tenant "globex"
    Then the resource of the other organization is not found

  Scenario: An operator session does not authenticate on a tenant host
    Given "olga" is signed in as an operator
    And "olga" takes the cookies of the base host to tenant "acme"
    When "olga" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401

  Scenario Outline: The operator address answers nothing about a session without one
    Given the request header "Host" is "platform.test:{servicePort}"
    When I send <method> "/api/platform/v1/auth/sessions/current"
    Then the response status is 401
    And the response is the error "unauthenticated"

    Examples:
      | method |
      | GET    |
      | DELETE |

  Scenario: A user session does not reach the operator operations
    Given the request header "Host" is "platform.test:{servicePort}"
    When "alice" sends GET "/api/platform/v1/tenants"
    Then the response status is 401
