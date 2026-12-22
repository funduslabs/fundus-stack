Feature: Browse a secret source
  So an admin can choose the path before a folder is backed by it. Only for
  those who hold `platform.manage_secrets`. Nothing of the source is stored.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And the secret source holds "/kv/API_KEY" with the value "source-value" for "acme"
    And the secret source holds "/kv/ZONE" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"

  @operation:listSecretSourceEntries:200
  Scenario: An admin opens the source and the folders in it, page by page
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}/secret-entries" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/kind" is "folder"
    And the response value "/data/0/attributes/name" is "kv"
    And the response value "/data/0/attributes/path" is "/"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}/secret-entries?filter[path]=/kv&page[size]=2" to tenant "acme"
    Then the response value "/data/0/attributes/name" is "db"
    And the response value "/data/1/attributes/name" is "API_KEY"
    And the response value "/data/1/attributes/path" is "/kv"
    And the response value "/data/1/attributes/isBindable" is "true"
    And the response has no value "/data/1/attributes/reference"
    And the response has no value "/data/2"
    And the response does not contain "source-value"
    And the response matches the documented schema
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response value "/data/0/attributes/name" is "ZONE"
    And the response value "/links/next" is "null"

  @operation:listSecretSourceEntries:400
  Scenario: A malformed path and a page backwards are refused
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}/secret-entries?filter[path]=kv" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[path]"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}/secret-entries?page[before]=x" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "page[before]"

  @operation:listSecretSourceEntries:404
  Scenario: A path the source does not have is not found
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}/secret-entries?filter[path]=/nowhere" to tenant "acme"
    Then the response status is 404
    And the response is the error "secret_not_found"
    And the response matches the documented schema

  @operation:listSecretSourceEntries:503
  Scenario: A source that is down is unavailable
    Given the secret source is unavailable
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}/secret-entries" to tenant "acme"
    Then the response status is 503
    And the response is the error "secret_source_unavailable"
    And the response matches the documented schema

  @operation:listSecretSourceEntries:502
  Scenario: A source that refuses the platform has failed
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "url": "{sourceUrl}/unauthorized" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}/secret-entries" to tenant "acme"
    Then the response status is 502
    And the response is the error "secret_source_auth_failed"
    And the response matches the documented schema

  @operation:listSecretSourceEntries:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-sources/{vault}/secret-entries" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listSecretSourceEntries:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-sources/{vault}/secret-entries" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listSecretSourceEntries:404
  Scenario: An unknown source is not found
    When "alice" sends GET "/api/platform/v1/secret-sources/01900000-0327-7756-8e6b-6e6f776e0000/secret-entries" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:listSecretSourceEntries:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-sources/{vault}/secret-entries" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
