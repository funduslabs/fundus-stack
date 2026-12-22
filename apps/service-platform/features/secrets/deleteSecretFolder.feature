Feature: Delete a folder of the secret store
  Whoever holds `manage` on a folder deletes it once it is empty, with the
  ETag they last read. It emits `platform.secret_folder.deleted`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"

  @operation:deleteSecretFolder:204 @event:platform.secret_folder.deleted
  Scenario: An owner deletes an empty folder and the rights on it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_folder.*"
    And "alice" gave the user "bob" the right "list" on the folder "/payments" of "acme"
    And "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.secret_folder.deleted" whose "/data/path" is "/payments"
    And the organization "acme" lists no relationship "secrets/folder:{folder.payments}#lister@user:{bob.id}"
    When "alice" sends GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 404

  @operation:deleteSecretFolder:409
  Scenario: A folder with something in it stays
    Given "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_folder_not_empty"
    And the response matches the documented schema
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.root}" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"

  @operation:deleteSecretFolder:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteSecretFolder:428
  Scenario: A deletion without If-Match is refused
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:deleteSecretFolder:401
  Scenario: Without a session it is refused
    Given the request header "If-Match" is "*"
    When I send DELETE "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:deleteSecretFolder:403
  Scenario: Without the right it is refused
    Given "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    And the request header "If-Match" is "*"
    When "bob" sends DELETE "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteSecretFolder:404
  Scenario: An unknown folder is not found
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteSecretFolder:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
