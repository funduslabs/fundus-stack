Feature: Test an identity provider
  Admins with `platform.manage_identity_providers` test an identity
  provider before they rely on it. The platform fetches the provider's
  discovery document and key set through the way out, as a sign-in does,
  and answers every check with whether it passed and why not: the
  document can be fetched, names the configured issuer and usable
  endpoints, and the key set holds a key that can verify an ID token. The
  test starts no sign-in and stores nothing.

  Background:
    Given an organization "acme" with the owner "alice"

  @smoke @operation:testIdentityProvider:200
  Scenario: A provider that works passes every check
    Given "alice" added the test identity provider "Okta" to "acme"
    And "alice" sends GET "/api/platform/v1/identity-providers/{Okta}" to tenant "acme"
    And I remember the response header "ETag" as "before"
    When "alice" sends POST "/api/platform/v1/identity-providers/{Okta}/test" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/type" is "identity-provider-tests"
    And the response value "/data/id" is "{Okta}"
    And the response value "/data/attributes/isPassed" is "true"
    And the response value "/data/attributes/checks/0/name" is "discovery"
    And the response value "/data/attributes/checks/1/name" is "issuer"
    And the response value "/data/attributes/checks/2/name" is "endpoints"
    And the response value "/data/attributes/checks/3/name" is "signing_keys"
    And the response value "/data/attributes/checks/3/isPassed" is "true"
    And the response value "/data/attributes/checks/3/reason" is "null"
    When "alice" sends GET "/api/platform/v1/identity-providers/{Okta}" to tenant "acme"
    Then the response header "ETag" is "{before}"

  @operation:testIdentityProvider:200
  Scenario: A disabled provider can be tested before it is turned on
    Given "alice" added the test identity provider "Okta" to "acme"
    And "alice" disabled the identity provider "Okta" in "acme"
    When "alice" sends POST "/api/platform/v1/identity-providers/{Okta}/test" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isPassed" is "true"

  @operation:testIdentityProvider:200
  Scenario: A provider whose discovery document cannot be fetched is unreachable
    Given "alice" added the test identity provider "Down" to "acme" whose discovery document cannot be fetched
    When "alice" sends POST "/api/platform/v1/identity-providers/{Down}/test" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/isPassed" is "false"
    And the response value "/data/attributes/checks/0/isPassed" is "false"
    And the response value "/data/attributes/checks/0/reason" is "unreachable"
    And the response value "/data/attributes/checks/1/reason" is "not_checked"
    And the response value "/data/attributes/checks/2/reason" is "not_checked"
    And the response value "/data/attributes/checks/3/reason" is "not_checked"

  @operation:testIdentityProvider:200
  Scenario: A provider whose discovery document names another issuer fails the issuer check
    Given "alice" added the test identity provider "Broken" to "acme" whose discovery names another issuer
    When "alice" sends POST "/api/platform/v1/identity-providers/{Broken}/test" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isPassed" is "false"
    And the response value "/data/attributes/checks/0/isPassed" is "true"
    And the response value "/data/attributes/checks/1/isPassed" is "false"
    And the response value "/data/attributes/checks/1/reason" is "issuer_mismatch"
    And the response value "/data/attributes/checks/2/isPassed" is "true"
    And the response value "/data/attributes/checks/3/isPassed" is "true"

  @operation:testIdentityProvider:200
  Scenario: A provider whose discovery document names an endpoint with a user name fails the endpoint check
    Given "alice" added the test identity provider "Leaky" to "acme" whose discovery names a token endpoint with a user name
    When "alice" sends POST "/api/platform/v1/identity-providers/{Leaky}/test" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isPassed" is "false"
    And the response value "/data/attributes/checks/1/isPassed" is "true"
    And the response value "/data/attributes/checks/2/isPassed" is "false"
    And the response value "/data/attributes/checks/2/reason" is "unusable_endpoints"
    And the response value "/data/attributes/checks/3/isPassed" is "true"

  @operation:testIdentityProvider:200
  Scenario: A provider whose key set has no signing key fails the key check
    Given "alice" added the test identity provider "Keyless" to "acme" whose key set has no signing key
    When "alice" sends POST "/api/platform/v1/identity-providers/{Keyless}/test" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isPassed" is "false"
    And the response value "/data/attributes/checks/2/isPassed" is "true"
    And the response value "/data/attributes/checks/3/isPassed" is "false"
    And the response value "/data/attributes/checks/3/reason" is "no_signing_keys"

  @operation:testIdentityProvider:404
  Scenario: An unknown provider is not found
    When "alice" sends POST "/api/platform/v1/identity-providers/01900000-000f-7756-8e6b-6e6f776e0000/test" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:testIdentityProvider:404
  Scenario: A provider of another organization is not found
    Given "alice" added the identity provider "Acme" to "acme"
    And an organization "globex" with the owner "gary"
    When "gary" sends POST "/api/platform/v1/identity-providers/{Acme}/test" to tenant "globex"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:testIdentityProvider:403
  Scenario: A member without the permission gets forbidden
    Given "alice" added the identity provider "Acme" to "acme"
    And the organization "acme" has the member "bob"
    When "bob" sends POST "/api/platform/v1/identity-providers/{Acme}/test" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:testIdentityProvider:401
  Scenario: Without a session nobody tests it
    Given "alice" added the identity provider "Acme" to "acme"
    When I send POST "/api/platform/v1/identity-providers/{Acme}/test" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:testIdentityProvider:429
  Scenario: Too many requests are limited
    Given "alice" added the identity provider "Acme" to "acme"
    And "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/identity-providers/{Acme}/test" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
