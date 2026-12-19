Feature: Delete an identity provider
  Admins with `platform.manage_identity_providers` delete an identity
  provider with its client secret, with the ETag they last read. While the
  organization enforces single sign-on, its last active provider cannot be
  deleted, so nobody is locked out.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" added the identity provider "Acme" to "acme"
    And "alice" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @operation:deleteIdentityProvider:204
  @event:platform.identity_provider.deleted
  Scenario: An owner deletes a provider
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.identity_provider.*"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.identity_provider.deleted" whose "/data/identityProviderId" is "{Acme}"
    When "alice" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 404

  @operation:deleteIdentityProvider:204
  Scenario: With single sign-on enforced, a disabled provider can be deleted
    Given the organization "acme" has the member "bob"
    And "alice" made "bob" a break-glass user in "acme"
    And "alice" enforced single sign-on in "acme"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Old", "issuer": "https://old.example.com", "clientId": "fundus", "clientSecret": "s3cr3t", "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    And I remember the response value "/data/id" as "old"
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/identity-providers/{old}" to tenant "acme"
    Then the response status is 204

  @operation:deleteIdentityProvider:409
  Scenario: With single sign-on enforced, the last active provider cannot be deleted
    Given the organization "acme" has the member "bob"
    And "alice" made "bob" a break-glass user in "acme"
    And "alice" enforced single sign-on in "acme"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 409
    And the response is the error "identity_provider_required"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 200

  @operation:deleteIdentityProvider:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteIdentityProvider:428
  Scenario: A deletion without If-Match is refused
    When "alice" sends DELETE "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:deleteIdentityProvider:404
  Scenario: An unknown provider is not found
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/identity-providers/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteIdentityProvider:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:deleteIdentityProvider:401
  Scenario: Without a session nobody deletes it
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:deleteIdentityProvider:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
