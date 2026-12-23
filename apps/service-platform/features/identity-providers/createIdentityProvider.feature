Feature: Add an identity provider
  Admins with `platform.manage_identity_providers` (owners and admins) add
  the OpenID Connect identity providers users of the organization sign in
  with (single sign-on). The client secret is stored encrypted with the data
  key of the organization and never returned; the response names the
  redirect URI to register at the provider. An issuer on a loopback,
  link-local or metadata address is refused, and the scopes always contain
  `openid`.

  Background:
    Given an organization "acme" with the owner "alice"

  @smoke @operation:createIdentityProvider:201
  @event:platform.identity_provider.created
  Scenario: An owner adds a provider; the secret is never shown
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.identity_provider.*"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Acme Login", "issuer": "https://login.acme.example.com", "clientId": "fundus", "clientSecret": "s3cr3t-value", "emailDomains": ["acme.example.com"] } } }
      """
    When "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 201
    And the response value "/data/type" is "identity-providers"
    And the response value "/data/attributes/name" is "Acme Login"
    And the response value "/data/attributes/issuer" is "https://login.acme.example.com"
    And the response value "/data/attributes/clientId" is "fundus"
    And the response value "/data/attributes/scopes" is "[\"openid\",\"email\",\"profile\"]"
    And the response value "/data/attributes/emailDomains" is "[\"acme.example.com\"]"
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/redirectUri" is "http://{acme.host}/api/platform/v1/auth/sso/callback"
    And the response has the value "/data/attributes/clientSecretUpdatedAt"
    And the response has no value "/data/attributes/clientSecret"
    And the response has no value "/meta"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "provider"
    And the webhook receiver receives a delivery of "platform.identity_provider.created"
    And the delivery value "/data/identityProviderId" is "{provider}"
    And the delivery object "/data" has only the members "identityProviderId"

  @operation:createIdentityProvider:201
  Scenario: A disabled provider with scopes of its own
    Given the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Staging", "issuer": "https://staging.example.com/realms/acme", "clientId": "fundus", "clientSecret": "s3cr3t", "scopes": ["openid", "email"], "status": "disabled" } } }
      """
    When "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/scopes" is "[\"openid\",\"email\"]"
    And the response value "/data/attributes/emailDomains" is "[]"
    And the response value "/data/attributes/status" is "disabled"

  @operation:createIdentityProvider:422
  Scenario: Scopes without openid are refused
    Given the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Acme", "issuer": "https://login.acme.example.com", "clientId": "fundus", "clientSecret": "s3cr3t", "scopes": ["email", "profile"] } } }
      """
    When "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/scopes"
    And the response matches the documented schema

  @operation:createIdentityProvider:422
  Scenario Outline: An issuer that cannot be used is refused (<issuer>)
    Given the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Acme", "issuer": "<issuer>", "clientId": "fundus", "clientSecret": "s3cr3t" } } }
      """
    When "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/issuer"

    Examples:
      | issuer                                  |
      | ftp://login.acme.example.com            |
      | https://login.acme.example.com/?tenant=1 |
      | https://127.0.0.1/                      |
      | https://[::1]/                          |
      | http://169.254.169.254/latest/meta-data |

  @operation:createIdentityProvider:400
  Scenario Outline: A document that breaks the schema is rejected (<pointer>)
    Given the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": <attributes> } }
      """
    When "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

    Examples:
      | pointer      | attributes                                                                                                                           |
      | clientSecret | { "name": "Acme", "issuer": "https://login.acme.example.com", "clientId": "fundus" }                                                 |
      | name         | { "name": "", "issuer": "https://login.acme.example.com", "clientId": "fundus", "clientSecret": "s3cr3t" }                           |
      | emailDomains | { "name": "Acme", "issuer": "https://login.acme.example.com", "clientId": "fundus", "clientSecret": "s3cr3t", "emailDomains": ["Acme.COM"] } |
      | redirectUri  | { "name": "Acme", "issuer": "https://login.acme.example.com", "clientId": "fundus", "clientSecret": "s3cr3t", "redirectUri": "https://evil.example.com" } |

  @operation:createIdentityProvider:201 @operation:createIdentityProvider:409
  Scenario: A second provider with the same issuer and client id is a conflict
    Given "alice" added the identity provider "Acme" to "acme"
    And "alice" sends GET "/api/platform/v1/identity-providers/{Acme}" to tenant "acme"
    And I remember the response value "/data/attributes/issuer" as "issuer"
    And I remember the response value "/data/attributes/clientId" as "clientId"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Acme again", "issuer": "{issuer}", "clientId": "{clientId}", "clientSecret": "other" } } }
      """
    When "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/clientId"
    And the response matches the documented schema

  @operation:createIdentityProvider:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Acme", "issuer": "https://login.acme.example.com", "clientId": "fundus", "clientSecret": "s3cr3t" } } }
      """
    When "bob" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createIdentityProvider:201
  Scenario: An admin may add providers
    Given the organization "acme" has the admin "adam"
    And the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Acme", "issuer": "https://login.acme.example.com", "clientId": "fundus", "clientSecret": "s3cr3t" } } }
      """
    When "adam" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 201

  @operation:createIdentityProvider:401
  Scenario: Without a session nobody adds a provider
    Given the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Acme", "issuer": "https://login.acme.example.com", "clientId": "fundus", "clientSecret": "s3cr3t" } } }
      """
    When I send POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:createIdentityProvider:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "identity-providers", "attributes": { "name": "Acme", "issuer": "https://login.acme.example.com", "clientId": "fundus", "clientSecret": "s3cr3t" } } }
      """
    When "alice" sends POST "/api/platform/v1/identity-providers" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
