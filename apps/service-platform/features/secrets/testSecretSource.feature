Feature: Test the connection to a secret source
  Asks the source for its status and says what it answered, 200 in any case.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And the secret source holds "/kv/API_KEY" with the value "source-value" for "acme"
    And the secret source holds "/kv/ZONE" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"

  @operation:testSecretSource:200
  Scenario: A source that answers, and one that does not
    When "alice" sends POST "/api/platform/v1/secret-sources/{vault}/test" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/state/status" is "ok"
    And the response value "/data/id" is "{vault}"
    And the response matches the documented schema
    When the secret source is unavailable
    And "alice" sends POST "/api/platform/v1/secret-sources/{vault}/test" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/state/status" is "unavailable"
    And the response matches the documented schema

  @operation:testSecretSource:401
  Scenario: Without a session it is refused
    When I send POST "/api/platform/v1/secret-sources/{vault}/test" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:testSecretSource:403
  Scenario: Without the right it is refused
    When "bob" sends POST "/api/platform/v1/secret-sources/{vault}/test" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:testSecretSource:404
  Scenario: An unknown source is not found
    When "alice" sends POST "/api/platform/v1/secret-sources/01900000-0327-7756-8e6b-6e6f776e0000/test" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:testSecretSource:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/secret-sources/{vault}/test" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
