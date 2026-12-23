Feature: Register a secret source
  Whoever holds `platform.manage_secrets` registers a system of the
  organization that serves the contract of secret sources. The platform asks
  it for its status first. It emits `platform.secret_source.created`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And a secret source runs

  @smoke @operation:createSecretSource:201 @event:platform.secret_source.created
  Scenario: An owner registers a source, which answers
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_source.*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "vault", "name": "The vault", "url": "{sourceUrl}/", "configurationUrl": "https://vault.example.com/configure" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/slug" is "vault"
    And the response value "/data/attributes/url" is "{sourceUrl}"
    And the response value "/data/attributes/isMtlsEnabled" is "false"
    And the response value "/data/attributes/configurationUrl" is "https://vault.example.com/configure"
    And the response value "/meta/state/status" is "ok"
    And the response value "/meta/state/contractVersion" is "1.0.0"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "vault"
    And the webhook receiver receives a delivery of "platform.secret_source.created"
    And the delivery value "/data/secretSourceId" is "{vault}"
    And the delivery value "/data/slug" is "vault"

  @operation:createSecretSource:201
  Scenario: A source that is not usable yet is registered with its state
    Given the secret source is unavailable
    And the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "vault", "name": "The vault", "url": "{sourceUrl}" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 201
    And the response value "/meta/state/status" is "unavailable"
    Given the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "strict", "name": "The vault", "url": "{sourceUrl}/unauthorized" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 201
    And the response value "/meta/state/status" is "unauthorized"

  @operation:createSecretSource:422
  Scenario: A server that speaks another version of the contract is refused
    Given the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "vault", "name": "The vault", "url": "{sourceUrl}/incompatible" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

  @operation:createSecretSource:422
  Scenario Outline: A URL a tenant may not register is refused (<case>)
    Given the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "vault", "name": "The vault", "url": "<url>"<more> } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/url"

    Examples:
      | case | url | more |
      | loopback | https://127.0.0.1/source | |
      | the metadata service | https://169.254.169.254/latest | |
      | inside the cluster | https://vault.default.svc/source | |
      | a host without a domain | https://vault | |
      | a user name | https://me@vault.example.com | |
      | a query | https://vault.example.com?tenant=acme | |
      | http with a client certificate | http://vault.example.com | , "isMtlsEnabled": true |

  @operation:createSecretSource:409
  Scenario: A slug the organization already uses is refused
    Given "alice" registered the secret source "vault" in "acme"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "vault", "name": "The vault", "url": "{sourceUrl}" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 409
    And the response is the error "slug_taken"
    And the response matches the documented schema

  @operation:createSecretSource:400
  Scenario: A malformed slug is refused
    Given the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "My Vault", "name": "The vault", "url": "{sourceUrl}" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/slug"
    And the response matches the documented schema

  @operation:createSecretSource:401
  Scenario: Without a session it is refused
    Given the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "vault", "name": "The vault", "url": "{sourceUrl}" } } }
      """
    When I send POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:createSecretSource:403
  Scenario: Without the right it is refused
    Given the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "vault", "name": "The vault", "url": "{sourceUrl}" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createSecretSource:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "secret-sources", "attributes": { "slug": "vault", "name": "The vault", "url": "{sourceUrl}" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-sources" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
