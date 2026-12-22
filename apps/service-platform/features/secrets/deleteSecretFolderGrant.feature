Feature: Take a right on a folder away
  Whoever holds `manage` on the folder takes away a right given on it. It ends
  at once and emits `platform.secret_folder.grant_deleted`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" created the secret folder "/payments/db" in "acme"
    And "alice" gave the user "bob" the right "list" on the folder "/payments" of "acme"
    And I remember the value "grant" as "inheritedGrant"
    And "alice" gave the user "bob" the right "write" on the folder "/payments/db" of "acme"

  @operation:deleteSecretFolderGrant:204 @event:platform.secret_folder.grant_deleted
  Scenario: An owner takes a right away; the inherited one stays
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_folder.*"
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{grant}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.secret_folder.grant_deleted"
    And the delivery value "/data/secretFolderGrantId" is "{grant}"
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments.db}" to tenant "acme"
    Then the response value "/meta/rights/0" is "list"
    And the response has no value "/meta/rights/1"

  @operation:deleteSecretFolderGrant:412
  Scenario: If-Match is not needed, but a stale one is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{grant}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteSecretFolderGrant:401
  Scenario: Without a session it is refused
    When I send DELETE "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{grant}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:deleteSecretFolderGrant:403
  Scenario: Without the right it is refused
    When "bob" sends DELETE "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{grant}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteSecretFolderGrant:404
  Scenario: An inherited right is not found here
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{inheritedGrant}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteSecretFolderGrant:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments.db}/secret-folder-grants/{grant}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
