Feature: List who has which right on a folder
  The rights given on the folder and on the folders above, which it inherits.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" created the secret folder "/payments/db" in "acme"
    And "alice" gave the user "bob" the right "list" on the folder "/payments" of "acme"
    And I remember the value "grant" as "inheritedGrant"
    And "alice" gave the user "bob" the right "write" on the folder "/payments/db" of "acme"

  @operation:listSecretFolderGrants:200
  Scenario: An owner sees the inherited rights and those given here
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/id" is "{inheritedGrant}"
    And the response value "/data/0/attributes/path" is "/payments"
    And the response value "/data/1/id" is "{grant}"
    And the response value "/data/1/attributes/right" is "write"
    And the response has no value "/data/2"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants?filter[isInherited]=false" to tenant "acme"
    Then the response value "/data/0/id" is "{grant}"
    And the response has no value "/data/1"
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants?filter[isInherited]=true&sort=-createdAt" to tenant "acme"
    Then the response value "/data/0/id" is "{inheritedGrant}"
    And the response has no value "/data/1"

  @operation:listSecretFolderGrants:200
  Scenario: A deleted user has no right left
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants" to tenant "acme" until the response value "/data" is "[]"
    And the organization "acme" lists no relationship "secrets/folder:{folder.payments}#lister@user:{bob.id}"

  @operation:listSecretFolderGrants:400
  Scenario: An unknown filter value is refused
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants?filter[isInherited]=maybe" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listSecretFolderGrants:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listSecretFolderGrants:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listSecretFolderGrants:404
  Scenario: An unknown folder is not found
    When "alice" sends GET "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000/secret-folder-grants" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:listSecretFolderGrants:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
