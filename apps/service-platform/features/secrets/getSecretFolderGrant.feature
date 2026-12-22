Feature: Read a right given on a folder
  Only a right given on this very folder; one it inherits is read where it was
  given.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" created the secret folder "/payments/db" in "acme"
    And "alice" gave the user "bob" the right "list" on the folder "/payments" of "acme"
    And I remember the value "grant" as "inheritedGrant"
    And "alice" gave the user "bob" the right "write" on the folder "/payments/db" of "acme"

  @operation:getSecretFolderGrant:200
  Scenario: An owner reads a right
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{grant}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/right" is "write"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getSecretFolderGrant:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{grant}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getSecretFolderGrant:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{grant}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getSecretFolderGrant:404
  Scenario: An inherited right is not found here
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{inheritedGrant}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getSecretFolderGrant:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{grant}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
