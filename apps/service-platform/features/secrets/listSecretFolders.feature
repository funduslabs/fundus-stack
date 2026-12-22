Feature: List the folders of the secret store
  The folders of the whole tree on which the caller holds a right, given there
  or on a folder above. The first request makes the root folder `/`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @operation:listSecretFolders:200
  Scenario: An owner of a new organization finds its root folder, always the same
    When "alice" sends GET "/api/platform/v1/secret-folders" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/path" is "/"
    And the response value "/data/0/attributes/name" is ""
    And the response value "/data/0/relationships/parent/data" is "null"
    And the response has no value "/data/1"
    And the response matches the documented schema
    And I remember the response value "/data/0/id" as "root"
    When "alice" sends GET "/api/platform/v1/secret-folders" to tenant "acme"
    Then the response value "/data/0/id" is "{root}"

  @operation:listSecretFolders:200
  Scenario: Folders are found by path, text and right
    Given "alice" created the secret folder "/payments/db" in "acme"
    And "alice" created the secret folder "/mail" in "acme"
    When "alice" sends GET "/api/platform/v1/secret-folders?filter[path]=/payments/db,/mail" to tenant "acme"
    Then the response value "/data/0/attributes/path" is "/mail"
    And the response value "/data/1/attributes/path" is "/payments/db"
    And the response has no value "/data/2"
    When "alice" sends GET "/api/platform/v1/secret-folders?filter[search]=pay&sort=-path&fields[secret-folders]=path" to tenant "acme"
    Then the response value "/data/0/attributes/path" is "/payments/db"
    And the response has no value "/data/0/attributes/name"
    And the response value "/data/1/attributes/path" is "/payments"
    And the response has no value "/data/2"
    When "alice" sends GET "/api/platform/v1/secret-folders?filter[right]=write" to tenant "acme"
    Then the response value "/data/3/attributes/path" is "/payments/db"
    When "alice" sends GET "/api/platform/v1/secret-folders?filter[right]=reveal" to tenant "acme"
    Then the response has no value "/data/0"

  @operation:listSecretFolders:200
  Scenario: A member sees only the folders below the one it has a right on
    Given "alice" created the secret folder "/payments/db" in "acme"
    And "alice" created the secret folder "/mail" in "acme"
    When "bob" sends GET "/api/platform/v1/secret-folders" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/0"
    Given "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    When "bob" sends GET "/api/platform/v1/secret-folders" to tenant "acme"
    Then the response value "/data/0/attributes/path" is "/payments"
    And the response value "/data/1/attributes/path" is "/payments/db"
    And the response has no value "/data/2"

  @operation:listSecretFolders:400
  Scenario: An unknown right is refused
    When "alice" sends GET "/api/platform/v1/secret-folders?filter[right]=own" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source parameter is "filter[right]"
    And the response matches the documented schema

  @operation:listSecretFolders:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-folders" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listSecretFolders:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-folders" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
