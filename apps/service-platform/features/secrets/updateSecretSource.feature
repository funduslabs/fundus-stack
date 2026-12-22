Feature: Change a secret source
  Everything but the slug, with the ETag last read. A new URL is asked for its
  status first. It emits `platform.secret_source.updated`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And the secret source holds "/kv/API_KEY" with the value "source-value" for "acme"
    And the secret source holds "/kv/ZONE" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"

  @operation:updateSecretSource:200 @event:platform.secret_source.updated
  Scenario: An owner renames a source and moves it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_source.*"
    And "alice" sends GET "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "name": "Main vault", "configurationUrl": "https://vault.example.com" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "Main vault"
    And the response has no value "/meta"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.secret_source.updated"
    And the delivery value "/data/secretSourceId" is "{vault}"
    And the delivery value "/data/changed/0" is "name"
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "url": "{sourceUrl}/unauthorized" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/state/status" is "unauthorized"

  @operation:updateSecretSource:400
  Scenario: The slug cannot change
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "slug": "other" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:updateSecretSource:422
  Scenario: Neither an incompatible server nor a document of another source is accepted
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "url": "{sourceUrl}/incompatible" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "01900000-0327-7756-8e6b-6e6f776e0000", "attributes": {} } }
      """
    When "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 422

  @operation:updateSecretSource:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "name": "Late" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateSecretSource:428
  Scenario: A change without If-Match is refused
    Given the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "name": "Late" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateSecretSource:401
  Scenario: Without a session it is refused
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "name": "Mine" } } }
      """
    When I send PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateSecretSource:403
  Scenario: Without the right it is refused
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "name": "Mine" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:updateSecretSource:404
  Scenario: An unknown source is not found
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "01900000-0327-7756-8e6b-6e6f776e0000", "attributes": { "name": "Mine" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secret-sources/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:updateSecretSource:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "name": "Mine" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
