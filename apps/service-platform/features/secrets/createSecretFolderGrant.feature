Feature: Give a right on a folder of the secret store
  Whoever holds `manage` on a folder gives users, teams and service accounts
  rights on it, which reach everything below. Each emits
  `platform.secret_folder.grant_created`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"

  @smoke @operation:createSecretFolderGrant:201 @event:platform.secret_folder.grant_created
  Scenario: An owner gives a user a right, which applies at once
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_folder.*"
    And the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "write" }, "relationships": { "principal": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/right" is "write"
    And the response value "/data/attributes/path" is "/payments"
    And the response value "/data/relationships/principal/data/id" is "{bob.id}"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "grant"
    And the webhook receiver receives a delivery of "platform.secret_folder.grant_created"
    And the delivery value "/data/secretFolderGrantId" is "{grant}"
    And the delivery value "/data/right" is "write"
    And the delivery value "/data/subjectId" is "{bob.id}"
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response value "/meta/rights/1" is "write"

  @operation:createSecretFolderGrant:201
  Scenario: A team gives a right to its subteams too when asked, and a service of the installation has one by its slug
    Given "alice" created the team "backend" in "acme"
    And "alice" created the team "database" inside "backend" in "acme"
    And "alice" added "bob" to the team "database" in "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "list" }, "relationships": { "principal": { "data": { "type": "teams", "id": "{backend.id}" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 403
    Given the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "use", "shouldIncludeSubteams": true }, "relationships": { "principal": { "data": { "type": "teams", "id": "{backend.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 201
    When "bob" sends GET "/api/platform/v1/secret-folders/{folder.payments}" to tenant "acme"
    Then the response status is 200
    Given the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "write" }, "relationships": { "principal": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 201

  @operation:createSecretFolderGrant:400
  Scenario: An unknown right is refused
    Given the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "own" }, "relationships": { "principal": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/right"
    And the response matches the documented schema

  @operation:createSecretFolderGrant:409
  Scenario: A right the principal was already given on this folder is refused
    Given "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "write" }, "relationships": { "principal": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_folder_grant_exists"
    And the response matches the documented schema

  @operation:createSecretFolderGrant:422
  Scenario: Neither an unknown principal nor a service account that would reveal gets a right
    Given the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "list" }, "relationships": { "principal": { "data": { "type": "users", "id": "01900000-0327-7756-8e6b-6e6f776e0000" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 422
    And the response is the error "grantee_unknown"
    And the error source pointer is "/data/relationships/principal/data"
    And the response matches the documented schema
    Given the organization "acme" has the service account "robot"
    And the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "reveal" }, "relationships": { "principal": { "data": { "type": "service-accounts", "id": "{robot.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 422
    And the response is the error "people_only_permission"
    Given the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "list", "shouldIncludeSubteams": true }, "relationships": { "principal": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    Given the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "use" }, "relationships": { "principal": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 422
    And the response is the error "grantee_unknown"

  @operation:createSecretFolderGrant:401
  Scenario: Without a session it is refused
    Given the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "list" }, "relationships": { "principal": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When I send POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:createSecretFolderGrant:403
  Scenario: Without the right it is refused
    Given "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "list" }, "relationships": { "principal": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createSecretFolderGrant:404
  Scenario: An unknown folder is not found
    Given the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "list" }, "relationships": { "principal": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000/secret-folder-grants" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:createSecretFolderGrant:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "secret-folder-grants", "attributes": { "right": "list" }, "relationships": { "principal": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secret-folder-grants" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
