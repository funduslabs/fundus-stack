Feature: Delete a tenant in two steps
  An operator marks a tenant for deletion (`status: deletion_due`): it is
  shut like a suspended one (its address answers `403`), and nothing is deleted. Nothing happens by
  itself. Until the final deletion an operator can cancel. No sooner than 30
  days after the mark, an operator starts the final deletion
  (`status: being_deleted`): the platform tells the services
  (`platform.tenant.purge_due`), and only once every installed service has
  confirmed that it deleted its data, the platform deletes the SpiceDB
  relationships, the keys and every row of the tenant. No way leads around a
  missing confirmation.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"

  @operation:updateTenant:200 @operation:updateTenant:409
  Scenario: A marked tenant is shut, and cancelling gives everything back
    Given the organization "acme" has the member "bob"
    And the outbox of tenant "acme" is worked off
    And I remember what the installation holds of tenant "acme"
    When "olga" sets the status of tenant "acme" to "deletion_due"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "deletion_due"
    And the response value "/data/attributes/markedForDeletionAt" matches "^20"
    And the response value "/data/attributes/finalDeletionAllowedAt" matches "^20"
    And the outbox of tenant "acme" holds 1 "platform.tenant.updated" event by the operator "{olga.email}" with a time
    And the outbox of tenant "acme" is worked off
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 403
    And the response is the error "tenant_suspended"
    And SpiceDB holds of tenant "acme" what it held
    When "olga" sets the status of tenant "acme" to "active"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/status"
    When "olga" sets the status of tenant "acme" to "suspended"
    Then the response status is 200
    And the response value "/data/attributes/status" is "suspended"
    And the response has no value "/data/attributes/markedForDeletionAt"
    When "olga" sets the status of tenant "acme" to "active"
    Then the response status is 200
    Given "alice" signs in to "acme" again
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And SpiceDB holds of tenant "acme" what it held

  @operation:updateTenant:409
  Scenario: The final deletion needs a mark that is 30 days old
    When "olga" sets the status of tenant "acme" to "being_deleted"
    Then the response status is 409
    And the response is the error "conflict"
    When "olga" sets the status of tenant "acme" to "deletion_due"
    Then the response status is 200
    When "olga" sets the status of tenant "acme" to "being_deleted"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/status"
    And the response matches the documented schema
    Given the tenant "acme" was marked for deletion 29 days ago
    When "olga" sets the status of tenant "acme" to "being_deleted"
    Then the response status is 409
    And the outbox of tenant "acme" holds no "platform.tenant.purge_due" event
    Given the tenant "acme" was marked for deletion 31 days ago
    When 1 second passes
    # Nothing happens by itself.
    Then the tenant "acme" is not deleted
    When "olga" sets the status of tenant "acme" to "being_deleted"
    Then the response status is 200
    And the response value "/data/attributes/status" is "being_deleted"

  Scenario: Nothing is deleted while one service has not confirmed, and everything once all have
    Given an organization "globex" with the owner "carol"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And the organization "acme" has the member "bob"
    And "alice" created the team "crew" in "acme"
    And "alice" created the team "night" inside "crew" in "acme"
    And the application "desk" is registered in "acme"
    And "alice" signed in to the application "desk" with the scope "openid offline_access" in "acme"
    And the product notes shares the notebook "ledger" of tenant "acme" with its own service account
    And the product notes shares the notebook "diary" of tenant "globex" with its own service account
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.tenant.updated"
    And "olga" sets the status of tenant "acme" to "deletion_due"
    And the tenant "acme" was marked for deletion 31 days ago
    When "olga" sets the status of tenant "acme" to "being_deleted"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the value "/data/attributes/unconfirmedServices/0"
    And the internal subscriber "wiki" receives a signed delivery of "platform.tenant.purge_due" whose "/data/tenantId" is "{acme.id}"
    And the outbox of tenant "acme" holds 1 "platform.tenant.purge_due" event by the operator "{olga.email}" with a time
    Given the services except "notes" confirmed the deletion of tenant "acme"
    And the outbox of tenant "acme" is worked off
    And the outbox of tenant "globex" is worked off
    And I remember what the installation holds of tenant "acme"
    And I remember what the installation holds of tenant "globex"
    When 1 second passes
    Then the tenant "acme" is not deleted
    And the installation holds of tenant "acme" what it held
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response value "/data/attributes/unconfirmedServices/0" is "notes"
    And the response has no value "/data/attributes/unconfirmedServices/1"
    Given the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And the response value "/data/attributes/service" is "notes"
    When the tenant "acme" is deleted
    Then the installation holds nothing of tenant "acme"
    And SpiceDB has no relationship "notes/notebook:{ledger}#reader@service_account:notes"
    And the organization "globex" lists the relationship "notes/notebook:{diary}#reader@service_account:notes"
    And the schema "platform" holds "{acme.id}" in no table
    And the schema "platform" holds "{alice.email}" in no table
    And the installation holds of tenant "globex" what it held
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 404
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 404
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response is the OAuth error "invalid_target"
    When "carol" sends GET "/api/platform/v1/organization" to tenant "globex"
    Then the response status is 200

  @operation:updateTenant:409 @operation:resendOwnerInvitationTenant:409 @operation:resetOwnerAccessTenant:409
  Scenario: A tenant that is being deleted can no longer be changed
    Given a tenant "initech"
    And "olga" sets the status of tenant "initech" to "deletion_due"
    And the tenant "initech" was marked for deletion 31 days ago
    And "olga" sets the status of tenant "initech" to "being_deleted"
    When "olga" sets the status of tenant "initech" to "suspended"
    Then the response status is 409
    And the response is the error "conflict"
    When "olga" sets the status of tenant "initech" to "active"
    Then the response status is 409
    When "olga" sends POST "/api/platform/v1/tenants/{initech.id}/resend-owner-invitation"
    Then the response status is 409
    And the response is the error "conflict"
    Given the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "nora.{scenario}@mail.test", "reason": "Every owner has left the company" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{initech.id}/reset-owner-access"
    Then the response status is 409
    And the response is the error "conflict"
    Given "olga" sends GET "/api/platform/v1/tenants/{initech.id}/products/notes"
    And I remember the response header "ETag" as "notesEtag"
    And the request header "If-Match" is "{notesEtag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "notes", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{initech.id}/products/notes"
    Then the response status is 409
    And the response is the error "conflict"

  Scenario: The host of a tenant being deleted serves only what a service needs to confirm
    Given the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    And "olga" sets the status of tenant "acme" to "deletion_due"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response is the OAuth error "invalid_target"
    Given the tenant "acme" was marked for deletion 31 days ago
    And "olga" sets the status of tenant "acme" to "being_deleted"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&audience=wiki
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response is the OAuth error "invalid_target"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&refresh_token=any&client_id={acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 404
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401

  @operation:createDeletionConfirmation:201 @operation:createDeletionConfirmation:200 @operation:createDeletionConfirmation:404 @operation:createDeletionConfirmation:409 @operation:createDeletionConfirmation:422
  Scenario: A service confirms only while the tenant is being deleted, and once
    Given the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema
    Given "olga" sets the status of tenant "acme" to "deletion_due"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 403
    And the response is the error "tenant_suspended"
    Given the request header "Host" is "nobody-{scenario}.platform.test:{servicePort}"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations"
    Then the response status is 404
    Given the tenant "acme" was marked for deletion 31 days ago
    And "olga" sets the status of tenant "acme" to "being_deleted"
    And the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/deletion-confirmations/platform.tenant.purge_due" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/confirmedAt" is "null"
    Given the request header "Idempotency-Key" is "confirm-{scenario}"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "confirmationId"
    Given the request header "Idempotency-Key" is "confirm-{scenario}"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } }, "meta": {} }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 422
    Given the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{confirmationId}"
    And the response matches the documented schema
    And the tenant "acme" is not deleted

  @operation:createDeletionConfirmation:400 @operation:createDeletionConfirmation:401 @operation:createDeletionConfirmation:403
  Scenario: Only a service confirms, with a valid document
    Given the product "notes" is enabled for the organization "acme"
    And "alice" sends GET "/api/notes/items" to tenant "acme"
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
    And "olga" sets the status of tenant "acme" to "deletion_due"
    And the tenant "acme" was marked for deletion 31 days ago
    And "olga" sets the status of tenant "acme" to "being_deleted"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes-for-alice" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response matches the documented schema
    Given the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When I send POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 401
    And the response matches the documented schema
    Given the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.user.deleted" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createDeletionConfirmation:429
  @event:platform.tenant.purge_due
  Scenario: Confirmations are rate limited
    Given the product "notes" holds a credential for "acme"
    And "notes" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema

  @uncovered-table
  Scenario: A table with a tenant_id that the deletion does not cover stops it before anything is deleted
    Given a table with a tenant_id that the deletion does not cover holds a row of tenant "acme"
    And "olga" sets the status of tenant "acme" to "deletion_due"
    And the tenant "acme" was marked for deletion 31 days ago
    And "olga" sets the status of tenant "acme" to "being_deleted"
    And the services except "none" confirmed the deletion of tenant "acme"
    And I remember what the installation holds of tenant "acme"
    When 1 second passes
    Then the tenant "acme" is not deleted
    And SpiceDB holds of tenant "acme" what it held
    Given the table the deletion does not cover is dropped
    When the tenant "acme" is deleted
    Then the installation holds nothing of tenant "acme"
