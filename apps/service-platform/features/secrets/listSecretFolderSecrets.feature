Feature: List the secrets in a folder
  Only the secrets directly in it, and never their values.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"
    And "alice" stored the secret "API_KEY" with the value "test-value" in the folder "/payments" of "acme"
    And "alice" stored the secret "TOP" with the value "test-value" in the folder "/" of "acme"

  @operation:listSecretFolderSecrets:200
  Scenario: A member with list sees the names, not the values
    Given "alice" gave the user "bob" the right "list" on the folder "/payments" of "acme"
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/name" is "API_KEY"
    And the response value "/data/1/attributes/name" is "DB_PASSWORD"
    And the response has no value "/data/2"
    And the response does not contain "test-value"
    And the response matches the documented schema
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments}/secrets?sort=-createdAt&page[size]=1" to tenant "acme"
    Then the response value "/data/0/attributes/name" is "API_KEY"
    And the response has no value "/data/1"

  @operation:listSecretFolderSecrets:400
  Scenario: An unknown sort field is refused
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments}/secrets?sort=value" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listSecretFolderSecrets:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listSecretFolderSecrets:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listSecretFolderSecrets:404
  Scenario: An unknown folder is not found
    When "alice" sends GET "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000/secrets" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:listSecretFolderSecrets:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
