Feature: Update, disable or enable an identity provider
  Admins with `platform.manage_identity_providers` change an identity
  provider, disable or enable it, or replace its client secret, with the
  ETag they last read. Changes emit `platform.identity_provider.updated` with
  the names of the changed attributes, never with a value of the secret.
  While the organization enforces single sign-on, its last active provider
  cannot be disabled, so nobody is locked out.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" added the identity provider "Acme" to "acme"
    And "alice" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And I remember the response value "/data/attributes/clientSecretUpdatedAt" as "secretSetAt"

  @operation:updateIdentityProvider:200
  @event:platform.identity_provider.updated
  Scenario: An owner renames a provider and changes its scopes and domains
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.identity_provider.*"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "name": "Acme SSO", "scopes": ["openid", "email"], "emailDomains": ["acme.example.com", "acme.example.org"] } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "Acme SSO"
    And the response value "/data/attributes/scopes" is "[\"openid\",\"email\"]"
    And the response value "/data/attributes/emailDomains" is "[\"acme.example.com\",\"acme.example.org\"]"
    And the response value "/data/attributes/clientSecretUpdatedAt" is "{secretSetAt}"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.identity_provider.updated" whose "/data/identityProviderId" is "{Acme}"
    And the delivery value "/data/changed" is "[\"name\",\"scopes\",\"emailDomains\"]"

  @operation:updateIdentityProvider:200
  Scenario: A new client secret replaces the old one and is never shown
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.identity_provider.*"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "clientSecret": "the-new-secret" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/attributes/clientSecret"
    And the response matches the documented schema
    And I remember the response value "/data/attributes/clientSecretUpdatedAt" as "secretReplacedAt"
    And I remember the response header "ETag" as "replaced"
    And the value "secretReplacedAt" differs from the value "secretSetAt"
    And the value "replaced" differs from the value "etag"
    And the webhook receiver receives a delivery of "platform.identity_provider.updated" whose "/data/identityProviderId" is "{Acme}"
    And the delivery value "/data/changed" is "[\"clientSecret\"]"

  @operation:updateIdentityProvider:200
  Scenario: Nothing changed emits nothing and keeps the ETag
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.identity_provider.*"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "name": "Acme" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 200
    And the response header "ETag" is "{etag}"
    And the webhook receiver receives no delivery of "platform.identity_provider.updated"

  @operation:updateIdentityProvider:200
  Scenario: With single sign-on enforced, a provider can be disabled while another stays active
    Given the organization "acme" has the member "bob"
    And "alice" made "bob" a break-glass user in "acme"
    And "alice" added the identity provider "Backup" to "acme"
    And "alice" enforced single sign-on in "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "disabled"

  @operation:updateIdentityProvider:409
  Scenario: With single sign-on enforced, the last active provider cannot be disabled
    Given the organization "acme" has the member "bob"
    And "alice" made "bob" a break-glass user in "acme"
    And "alice" enforced single sign-on in "acme"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 409
    And the response is the error "identity_provider_required"
    And the error source pointer is "/data/attributes/status"
    And the response matches the documented schema

  @operation:updateIdentityProvider:409
  Scenario: The issuer and client id of another provider are a conflict
    Given "alice" added the identity provider "Other" to "acme"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "issuer": "https://other.idp.example.com" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/clientId"

  @operation:updateIdentityProvider:422
  Scenario Outline: An unusable issuer or scopes are refused (<pointer>)
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": <attributes> } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "<pointer>"
    And the response matches the documented schema

    Examples:
      | pointer                  | attributes                                     |
      | /data/attributes/issuer  | { "issuer": "https://login.example.com/#top" } |
      | /data/attributes/scopes  | { "scopes": ["profile"] }                      |

  @operation:updateIdentityProvider:422
  Scenario: A document for another provider is refused
    Given "alice" added the identity provider "Other" to "acme"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Other}", "attributes": { "name": "x" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/id"

  @operation:updateIdentityProvider:400
  Scenario: A read-only attribute is rejected
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "redirectUri": "https://evil.example.com/callback" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:updateIdentityProvider:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "name": "x" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateIdentityProvider:428
  Scenario: A change without If-Match is refused
    Given the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "name": "x" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateIdentityProvider:404
  Scenario: An unknown provider is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "01900000-000f-7756-8e6b-6e6f776e0000", "attributes": { "name": "x" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:updateIdentityProvider:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "status": "disabled" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:updateIdentityProvider:401
  Scenario: Without a session nobody changes it
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "status": "disabled" } } }
      """
    When I send PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateIdentityProvider:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "id": "{Acme}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
