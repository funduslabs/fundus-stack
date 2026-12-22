Feature: Read a secret source
  Only for those who hold `platform.manage_secrets`. The source is not asked.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And the secret source holds "/kv/API_KEY" with the value "source-value" for "acme"
    And the secret source holds "/kv/ZONE" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"

  @operation:getSecretSource:200
  Scenario: An owner reads a source
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "The vault"
    And the response has no value "/meta"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getSecretSource:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getSecretSource:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getSecretSource:404
  Scenario: An unknown source is not found
    When "alice" sends GET "/api/platform/v1/secret-sources/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getSecretSource:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
