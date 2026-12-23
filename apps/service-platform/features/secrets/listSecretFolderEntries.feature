Feature: Browse the source of a folder
  One level at a path of the source, as it answers now. Nothing of it is
  stored. Names that no reference can hold are not bindable.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And the secret source holds "/kv/API_KEY" with the value "source-value" for "acme"
    And the secret source holds "/kv/ZONE" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"
    And "alice" opened the path "/kv" of the secret source "vault" as the folder "/vault" of "acme"

  @smoke @operation:listSecretFolderEntries:200
  Scenario: A member with list opens the folder and the folders in it, page by page
    Given "alice" gave the user "bob" the right "list" on the folder "/vault" of "acme"
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries?page[size]=2" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/kind" is "folder"
    And the response value "/data/0/attributes/name" is "db"
    And the response value "/data/0/attributes/isBindable" is "true"
    And the response value "/data/1/attributes/kind" is "secret"
    And the response value "/data/1/attributes/reference" is "secret://vault/API_KEY"
    And the response value "/data/1/attributes/version" is "1"
    And the response has no value "/data/2"
    And the response does not contain "source-value"
    And the response matches the documented schema
    And I remember the response value "/links/next" as "next"
    And I remember the response value "/data/1/id" as "entry"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response value "/data/0/attributes/name" is "ZONE"
    And the response value "/links/next" is "null"
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries?filter[path]=/db" to tenant "acme"
    Then the response value "/data/0/attributes/reference" is "secret://vault/db/DB_PASSWORD"
    And the response value "/data/0/attributes/path" is "/db"
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries" to tenant "acme"
    Then the response value "/data/1/id" is "{entry}"

  @operation:listSecretFolderEntries:200
  Scenario: Names no reference can hold are shown as not bindable
    Given "alice" opened the path "/" of the secret source "vault" as the folder "/all" of "acme"
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.all}/secret-entries?filter[path]=/odd" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/name" is "db-password"
    And the response value "/data/0/attributes/isBindable" is "false"
    And the response has no value "/data/0/attributes/reference"
    And the response value "/data/1/attributes/name" is "my folder"
    And the response value "/data/1/attributes/isBindable" is "false"

  @operation:listSecretFolderEntries:400
  Scenario: A malformed path and a page backwards are refused
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries?filter[path]=db" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[path]"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries?page[before]=x" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "page[before]"

  @operation:listSecretFolderEntries:409
  Scenario: A folder of the internal store has no source
    Given "alice" created the secret folder "/payments" in "acme"
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments}/secret-entries" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:listSecretFolderEntries:404
  Scenario: A path the source does not have is not found
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries?filter[path]=/nowhere" to tenant "acme"
    Then the response status is 404
    And the response is the error "secret_not_found"
    And the response matches the documented schema

  @operation:listSecretFolderEntries:503
  Scenario: A source that is down is unavailable
    Given the secret source is unavailable
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries" to tenant "acme"
    Then the response status is 503
    And the response is the error "secret_source_unavailable"
    And the response matches the documented schema

  @operation:listSecretFolderEntries:502
  Scenario: A source that refuses the platform has failed
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "url": "{sourceUrl}/unauthorized" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries" to tenant "acme"
    Then the response status is 502
    And the response is the error "secret_source_auth_failed"
    And the response matches the documented schema

  @operation:listSecretFolderEntries:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listSecretFolderEntries:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listSecretFolderEntries:404
  Scenario: An unknown folder is not found
    When "alice" sends GET "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000/secret-entries" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:listSecretFolderEntries:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.vault}/secret-entries" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
