Feature: Get a user
  Members read every user of their organization (`user#view`); a user
  that does not exist, or that the caller may not view, is `404`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: A member reads another user
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/type" is "users"
    And the response value "/data/id" is "{alice.id}"
    And the response value "/data/attributes/email" is "{alice.email}"
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/mfaEnabled" is "false"
    And the response has the header "ETag"
    And the response matches the documented schema

  Scenario: A user reads itself with sparse fieldsets
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}?fields[users]=displayName" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/displayName" is "bob"
    And the response has no value "/data/attributes/email"

  Scenario: An authenticator app shows as mfaEnabled
    Given an organization "globex" that requires MFA with the owner "gary"
    When "gary" sends GET "/api/platform/v1/organization/users/{gary.id}" to tenant "globex"
    Then the response status is 200
    And the response value "/data/attributes/mfaEnabled" is "true"

  Scenario: An unknown user is not found
    When "alice" sends GET "/api/platform/v1/organization/users/usr_unknown{scenario}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: Without a session no user is shown
    When I send GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
