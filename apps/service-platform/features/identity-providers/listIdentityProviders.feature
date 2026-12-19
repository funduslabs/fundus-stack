Feature: List identity providers
  Admins with `platform.manage_identity_providers` list the organization's
  identity providers, oldest first by default, filtered by status. Client
  secrets are never listed.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" added the identity provider "First" to "acme"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Second", "issuer": "https://second.example.com", "clientId": "fundus", "clientSecret": "s3cr3t", "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    And I remember the response value "/data/id" as "Second"

  @operation:listIdentityProviders:200
  Scenario: An owner lists the providers, oldest first
    When "alice" sends GET "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{First},{Second}" in this order
    And the response has no value "/data/0/attributes/clientSecret"
    And the response value "/data/1/attributes/redirectUri" is "http://{acme.host}/api/platform/v1/auth/sso/callback"
    And the response matches the documented schema

  @operation:listIdentityProviders:200
  Scenario: Newest first, only disabled ones and pages
    When "alice" sends GET "/api/platform/v1/identity-providers?sort=-createdAt" to tenant "acme"
    Then the response lists the resources "{Second},{First}" in this order
    When "alice" sends GET "/api/platform/v1/identity-providers?filter[status]=disabled&fields[identity-providers]=status" to tenant "acme"
    Then the response lists the resources "{Second}" in this order
    And the response has no value "/data/0/attributes/issuer"
    When "alice" sends GET "/api/platform/v1/identity-providers?page[size]=1" to tenant "acme"
    Then the response lists the resources "{First}" in this order
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "{Second}" in this order

  @operation:listIdentityProviders:403
  Scenario: A member without the permission is refused
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listIdentityProviders:400
  Scenario: An unknown sort field is a bad request
    When "alice" sends GET "/api/platform/v1/identity-providers?sort=issuer" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listIdentityProviders:401
  Scenario: Without a session nobody lists
    When I send GET "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listIdentityProviders:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
