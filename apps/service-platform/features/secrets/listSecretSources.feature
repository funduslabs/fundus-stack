Feature: List the secret sources
  Only for those who hold `platform.manage_secrets`. No source is asked.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And the secret source holds "/kv/API_KEY" with the value "source-value" for "acme"
    And the secret source holds "/kv/ZONE" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"
    And "alice" registered the secret source "archive" in "acme"

  @operation:listSecretSources:200
  Scenario: An owner sees the sources by name
    Given the secret source is unavailable
    When "alice" sends GET "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/slug" is "archive"
    And the response value "/data/1/attributes/slug" is "vault"
    And the response has no value "/data/2"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secret-sources?filter[search]=VAULT&sort=-createdAt" to tenant "acme"
    Then the response value "/data/0/attributes/slug" is "vault"
    And the response has no value "/data/1"

  @operation:listSecretSources:400
  Scenario: An unknown sort field is refused
    When "alice" sends GET "/api/platform/v1/secret-sources?sort=url" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listSecretSources:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listSecretSources:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listSecretSources:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
