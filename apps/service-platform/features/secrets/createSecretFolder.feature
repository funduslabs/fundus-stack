Feature: Create a folder in the secret store
  Whoever holds `manage` on a folder creates folders in it. They inherit its
  rights. Each emits `platform.secret_folder.created`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"

  @smoke @operation:createSecretFolder:201 @event:platform.secret_folder.created
  Scenario: An owner creates a folder in a folder
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_folder.*"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "db" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folders" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/path" is "/payments/db"
    And the response value "/data/relationships/parent/data/id" is "{folder.payments}"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "folder"
    And the webhook receiver receives a delivery of "platform.secret_folder.created" whose "/data/path" is "/payments/db"
    And the delivery value "/data/secretFolderId" is "{folder}"
    And the delivery value "/data/path" is "/payments/db"
    And the delivery value "/actor/id" is "{alice.id}"

  @operation:createSecretFolder:201
  Scenario: A member with manage on a folder creates one in it, but not beside it
    Given "alice" gave the user "bob" the right "manage" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "db" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folders" to tenant "acme"
    Then the response status is 201
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "mail" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.root}/secret-folders" to tenant "acme"
    Then the response status is 403

  @operation:createSecretFolder:400
  Scenario: A path in a source without the source is refused
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "db", "sourcePath": "/" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folders" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source pointer is "/data/relationships"
    And the response matches the documented schema

  @operation:createSecretFolder:400
  Scenario: A name that is no segment of a path is refused
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "a/b" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.root}/secret-folders" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/name"
    And the response matches the documented schema

  @operation:createSecretFolder:409
  Scenario: A name the folder already has is refused
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "payments" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.root}/secret-folders" to tenant "acme"
    Then the response status is 409
    And the response is the error "name_taken"
    And the response matches the documented schema

  @operation:createSecretFolder:422
  Scenario: More than 20 folders on one path are refused
    Given "alice" created the secret folder "/a/a/a/a/a/a/a/a/a/a/a/a/a/a/a/a/a/a/a/a" in "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "a" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.a.a.a.a.a.a.a.a.a.a.a.a.a.a.a.a.a.a.a.a}/secret-folders" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the response matches the documented schema

  @operation:createSecretFolder:401
  Scenario: Without a session it is refused
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "db" } } }
      """
    When I send POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folders" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:createSecretFolder:403
  Scenario: Without the right it is refused
    Given "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "db" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folders" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createSecretFolder:404
  Scenario: An unknown folder is not found
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "db" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000/secret-folders" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:createSecretFolder:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "db" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folders" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
