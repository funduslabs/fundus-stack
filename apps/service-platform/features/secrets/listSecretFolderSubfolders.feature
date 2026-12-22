Feature: List the folders in a folder
  Only the folders directly in it; rights inherit, so whoever sees a folder
  sees them all.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" created the secret folder "/payments/db" in "acme"
    And "alice" created the secret folder "/mail" in "acme"

  @operation:listSecretFolderSubfolders:200
  Scenario: The folders directly in the root
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.root}/secret-folders?page[size]=1" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/path" is "/mail"
    And the response has no value "/data/1"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.root}/secret-folders?sort=-path" to tenant "acme"
    Then the response value "/data/0/attributes/path" is "/payments"
    And the response value "/data/1/attributes/path" is "/mail"
    And the response has no value "/data/2"

  @operation:listSecretFolderSubfolders:400
  Scenario: An unknown sort field is refused
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.root}/secret-folders?sort=size" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listSecretFolderSubfolders:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-folders/{folder.root}/secret-folders" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listSecretFolderSubfolders:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.root}/secret-folders" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listSecretFolderSubfolders:404
  Scenario: An unknown folder is not found
    When "alice" sends GET "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000/secret-folders" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:listSecretFolderSubfolders:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.root}/secret-folders" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
