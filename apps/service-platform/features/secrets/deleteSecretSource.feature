Feature: Remove a secret source
  Not while a service uses a secret of it, nor while a folder is backed by it.
  It emits `platform.secret_source.deleted`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And the secret source holds "/kv/API_KEY" with the value "source-value" for "acme"
    And the secret source holds "/kv/ZONE" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"
    And "alice" opened the path "/kv" of the secret source "vault" as the folder "/vault" of "acme"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"

  @operation:deleteSecretSource:204 @operation:deleteSecretSource:409 @event:platform.secret_source.deleted
  Scenario: A source goes after its bindings and folders
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_source.*"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://vault/db/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "binding"
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_in_use"
    And the response value "/errors/0/meta/consumers/0/reference" is "secret://vault/db/DB_PASSWORD"
    And the response value "/errors/0/meta/consumers/0/consumer" is "notes"
    And the response matches the documented schema
    When "alice" sends DELETE "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 204
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_source_has_folders"
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.vault}" to tenant "acme"
    Then the response status is 204
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.secret_source.deleted" whose "/data/secretSourceId" is "{vault}"

  @operation:deleteSecretSource:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteSecretSource:428
  Scenario: A deletion without If-Match is refused
    When "alice" sends DELETE "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:deleteSecretSource:401
  Scenario: Without a session it is refused
    Given the request header "If-Match" is "*"
    When I send DELETE "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:deleteSecretSource:403
  Scenario: Without the right it is refused
    Given the request header "If-Match" is "*"
    When "bob" sends DELETE "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteSecretSource:404
  Scenario: An unknown source is not found
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-sources/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteSecretSource:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
