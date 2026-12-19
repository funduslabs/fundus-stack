Feature: Get an identity provider
  Admins with `platform.manage_identity_providers` read one identity
  provider, with an ETag for later changes. The client secret is never
  shown; a missing provider, or one of another organization, is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" added the identity provider "Acme" to "acme"

  @operation:getIdentityProvider:200
  Scenario: An owner reads a provider
    When "alice" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{Acme}"
    And the response value "/data/attributes/name" is "Acme"
    And the response value "/data/attributes/issuer" is "https://acme.idp.example.com"
    And the response value "/data/attributes/redirectUri" is "http://{acme.host}/api/platform/v1/auth/sso/callback"
    And the response has no value "/data/attributes/clientSecret"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getIdentityProvider:200
  Scenario: Sparse fieldsets keep the ETag of the whole provider
    When "alice" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    And I remember the response header "ETag" as "full"
    When "alice" sends GET "/api/platform/v1/identity-providers/{Acme}?fields[identity-providers]=status" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/attributes/issuer"
    And the response header "ETag" is "{full}"

  @operation:getIdentityProvider:404
  Scenario: An unknown provider is not found
    When "alice" sends GET "/api/platform/v1/identity-providers/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getIdentityProvider:404
  Scenario: A provider of another organization is not found
    Given an organization "globex" with the owner "gary"
    When "gary" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "globex"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:getIdentityProvider:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:getIdentityProvider:401
  Scenario: Without a session nobody reads it
    When I send GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getIdentityProvider:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
