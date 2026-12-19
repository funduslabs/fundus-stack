Feature: Delete the data of a disabled product in two steps
  Disabling a product keeps its permissions, its relationships and its data.
  No sooner than 30 days later, an operator can start the final deletion
  (`dataStatus: being_deleted`): the platform tells the product
  (`platform.product.purge_due`), and only once the product has confirmed that
  it deleted its data of the tenant, the platform removes the product's
  permissions and relationships of that tenant. Enabling the product again
  before the start cancels. Nothing happens by itself, and until something is
  decided the operators are reminded by email once a week.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"

  @operation:updateTenantProduct:200 @operation:getDeletionConfirmation:200 @operation:createDeletionConfirmation:201
  Scenario: The permissions and relationships go once the product has confirmed, and those of nobody else
    Given an organization "globex" with the owner "carol"
    And the organization "globex" has the member "dora"
    And the product "notes" is enabled for the organization "globex"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "alice" gave the permission "platform.view_directory" to "bob" in "acme"
    And "carol" gave the permission "notes.use" to "dora" in "globex"
    And "alice" created the role "editor" with the permissions "notes.edit, platform.view_directory" in "acme"
    And the product notes shares the notebook "ledger" of tenant "acme" with its own service account
    And the product notes shares the notebook "diary" of tenant "globex" with its own service account
    When "olga" disables the product "notes" of tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/dataStatus" is "kept"
    And the response value "/data/attributes/disabledAt" matches "^20"
    And the response value "/data/attributes/finalDeletionAllowedAt" matches "^20"
    Given the product "notes" of tenant "acme" was disabled 31 days ago
    When 1 second passes
    # Nothing happens by itself.
    Then the data of the product "notes" of tenant "acme" is not deleted
    And the outbox of tenant "acme" holds no "platform.product.purge_due" event
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/dataStatus" is "being_deleted"
    And the response value "/data/attributes/unconfirmedServices/0" is "notes"
    And the internal subscriber "wiki" receives a signed delivery of "platform.product.purge_due" whose "/data/productId" is "notes"
    And the outbox of tenant "acme" holds 1 "platform.product.purge_due" event by the operator "{olga.email}" with a time
    And the outbox of tenant "acme" is worked off
    When 1 second passes
    Then the data of the product "notes" of tenant "acme" is not deleted
    And SpiceDB has the relationship "tenant:{acme.id}#assigned_notes_use@user:{bob.id}"
    And SpiceDB has the relationship "notes/notebook:{ledger}#reader@service_account:notes"
    Given the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/deletion-confirmations/platform.product.purge_due" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/confirmedAt" is "null"
    Given the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.product.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And the response value "/data/attributes/service" is "notes"
    And the response value "/data/attributes/eventType" is "platform.product.purge_due"
    When the data of the product "notes" of tenant "acme" is deleted
    Then SpiceDB has no relationship "tenant:{acme.id}#assigned_notes_use@user:{bob.id}"
    And SpiceDB has no relationship "role:{editor.id}#notes_edit@user:*"
    And SpiceDB has no relationship "notes/notebook:{ledger}#reader@service_account:notes"
    And SpiceDB has no relationship "notes/notebook:{ledger}#tenant@tenant:{acme.id}"
    And SpiceDB has the relationship "role:{editor.id}#platform_view_directory@user:*"
    And SpiceDB has the relationship "tenant:{acme.id}#assigned_platform_view_directory@user:{bob.id}"
    And SpiceDB has the relationship "tenant:{globex.id}#assigned_notes_use@user:{dora.id}"
    And SpiceDB has the relationship "notes/notebook:{diary}#reader@service_account:notes"
    And SpiceDB has the relationship "notes/notebook:{diary}#tenant@tenant:{globex.id}"
    When "alice" sends GET "/api/platform/v1/organization/roles/{editor.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/relationships/permissions/data/0/id" is "platform.view_directory"
    And the response has no value "/data/relationships/permissions/data/1"
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response has no value "/data/attributes/dataStatus"
    When "notes" sends GET "/api/platform/v1/deletion-confirmations/platform.product.purge_due" to tenant "acme"
    Then the response status is 404
    When "olga" enables the product "notes" of tenant "acme"
    Then the response status is 200
    And SpiceDB has no relationship "tenant:{acme.id}#assigned_notes_use@user:{bob.id}"

  Scenario: Enabling the product again cancels, and disabling it again starts the 30 days anew
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
    And "olga" disables the product "notes" of tenant "acme"
    And the product "notes" of tenant "acme" was disabled 31 days ago
    When "olga" enables the product "notes" of tenant "acme"
    Then the response status is 200
    And the response has no value "/data/attributes/dataStatus"
    And SpiceDB has the relationship "tenant:{acme.id}#assigned_notes_use@user:{bob.id}"
    When "olga" disables the product "notes" of tenant "acme"
    Then the response value "/data/attributes/dataStatus" is "kept"
    Given the product "notes" of tenant "acme" was disabled 29 days ago
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/dataStatus"
    And the response matches the documented schema
    And the outbox of tenant "acme" holds no "platform.product.purge_due" event

  Scenario: A record that was left behind does not shorten the 30 days
    Given "olga" disables the product "notes" of tenant "acme"
    And the product "notes" of tenant "acme" was disabled 31 days ago
    And "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    # As a replica of an earlier version would enable it: the record stays.
    And the product "notes" is enabled for the organization "acme"
    When "olga" disables the product "notes" of tenant "acme"
    Then the response value "/data/attributes/dataStatus" is "kept"
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 409

  @operation:updateTenantProduct:409
  Scenario: Once started, the deletion cannot be cancelled and the product cannot be enabled
    Given "olga" disables the product "notes" of tenant "acme"
    And the product "notes" of tenant "acme" was disabled 31 days ago
    And "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    When "olga" enables the product "notes" of tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/isEnabled"
    And the response matches the documented schema
    When "olga" sets the data of the product "notes" of tenant "acme" to "kept"
    Then the response status is 409
    And the error source pointer is "/data/attributes/dataStatus"
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 200
    And the outbox of tenant "acme" holds 1 "platform.product.purge_due" event by the operator "{olga.email}" with a time

  @operation:updateTenantProduct:409
  Scenario: The final deletion is refused for an enabled product, one never disabled and a shut tenant
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 409
    And the response is the error "conflict"
    When "olga" sets the data of the product "wiki" of tenant "acme" to "being_deleted"
    Then the response status is 409
    Given "olga" disables the product "notes" of tenant "acme"
    And the product "notes" of tenant "acme" was disabled 31 days ago
    And "olga" sets the status of tenant "acme" to "suspended"
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 409
    Given "olga" sets the status of tenant "acme" to "active"
    And "olga" sets the status of tenant "acme" to "deletion_due"
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 409
    And the outbox of tenant "acme" holds no "platform.product.purge_due" event
    And the data of the product "notes" of tenant "acme" is not deleted

  @operation:createDeletionConfirmation:409 @operation:getDeletionConfirmation:404
  Scenario: A product confirms only its own deletion, and only once it has started
    Given "olga" disables the product "notes" of tenant "acme"
    And the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/deletion-confirmations/platform.product.purge_due" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema
    Given the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.product.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    Given the product "notes" of tenant "acme" was disabled 31 days ago
    And "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    And the product "wiki" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.product.purge_due" } } }
      """
    When "wiki" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 409
    When "wiki" sends GET "/api/platform/v1/deletion-confirmations/platform.product.purge_due" to tenant "acme"
    Then the response status is 404
    When 1 second passes
    Then the data of the product "notes" of tenant "acme" is not deleted

  @event:platform.product.purge_due
  Scenario: The product is told again every 24 hours until it confirms
    Given "olga" disables the product "notes" of tenant "acme"
    And the product "notes" of tenant "acme" was disabled 31 days ago
    And "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    And the product "notes" of tenant "acme" was told to delete its data 23 hours ago
    When 1 second passes
    Then the outbox of tenant "acme" comes to hold 1 "platform.product.purge_due" events
    Given the product "notes" of tenant "acme" was told to delete its data 25 hours ago
    Then the outbox of tenant "acme" comes to hold 2 "platform.product.purge_due" events
    When 1 second passes
    Then the outbox of tenant "acme" comes to hold 2 "platform.product.purge_due" events

  Scenario: While the tenant is marked for deletion, the platform deletes nothing of the product
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
    And "olga" disables the product "notes" of tenant "acme"
    And the product "notes" of tenant "acme" was disabled 31 days ago
    And "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    And the outbox of tenant "acme" is worked off
    And "olga" sets the status of tenant "acme" to "deletion_due"
    And the product "notes" confirmed the deletion of its data of tenant "acme"
    When 1 second passes
    Then the data of the product "notes" of tenant "acme" is not deleted
    And SpiceDB has the relationship "tenant:{acme.id}#assigned_notes_use@user:{bob.id}"
    Given "olga" sets the status of tenant "acme" to "suspended"
    When the data of the product "notes" of tenant "acme" is deleted
    Then SpiceDB has no relationship "tenant:{acme.id}#assigned_notes_use@user:{bob.id}"

  @operation:getDeletionConfirmation:400 @operation:getDeletionConfirmation:401 @operation:getDeletionConfirmation:403
  Scenario: Only a service reads what it has to confirm, with a valid request
    Given "alice" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "notes-for-alice" uses the bearer token "{exchanged}"
    When "notes-for-alice" sends GET "/api/platform/v1/deletion-confirmations/platform.product.purge_due" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response matches the documented schema
    When I send GET "/api/platform/v1/deletion-confirmations/platform.product.purge_due" to tenant "acme"
    Then the response status is 401
    And the response matches the documented schema
    Given the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/deletion-confirmations/platform.product.purge_due?include=tenant" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema
    When "notes" sends GET "/api/platform/v1/deletion-confirmations/platform.user.deleted" to tenant "acme"
    Then the response status is 404

  @operation:getDeletionConfirmation:429
  Scenario: Reading what to confirm is rate limited
    Given the product "notes" holds a credential for "acme"
    And "notes" has used up the rate limit
    When "notes" sends GET "/api/platform/v1/deletion-confirmations/platform.product.purge_due" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema

  Scenario: Operators are reminded once a week of what waits to be deleted
    Given an organization "globex" with the owner "carol"
    And "olga" disables the product "notes" of tenant "acme"
    And "olga" sets the status of tenant "globex" to "deletion_due"
    Then "olga" has 0 mails with the subject "Waiting to be deleted" that list "({acme.slug})"
    Given the product "notes" of tenant "acme" was disabled 8 days ago
    Then "olga" receives a mail with the subject "Waiting to be deleted" that lists "({acme.slug}): disabled on "
    And the mail contains "({globex.slug}): marked for deletion on "
    And "olga" has 1 mails with the subject "Waiting to be deleted" that list "({acme.slug})"
    Given the tenant "globex" was marked for deletion 8 days ago and nobody was reminded
    Then "olga" has 2 mails with the subject "Waiting to be deleted" that list "({acme.slug})"
