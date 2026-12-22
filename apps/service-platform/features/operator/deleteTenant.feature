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
    When "olga" sets the status of tenant "acme" to "deletion_due"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "deletion_due"
    And the response value "/data/attributes/markedForDeletionAt" matches "^20"
    And the response value "/data/attributes/finalDeletionAllowedAt" matches "^20"
    # The internal subscribers get an event after the reactions to it, which end the sessions of the tenant.
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/status" is "deletion_due"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 403
    And the response is the error "tenant_suspended"
    When "olga" sets the status of tenant "acme" to "active"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/status"
    When "olga" sets the status of tenant "acme" to "suspended"
    Then the response status is 200
    And the response value "/data/attributes/status" is "suspended"
    And the response has no value "/data/attributes/markedForDeletionAt"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/status" is "suspended"
    When "olga" sets the status of tenant "acme" to "active"
    Then the response status is 200
    Given "alice" signs in to "acme" again
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200

  @operation:updateTenant:409
  Scenario: The final deletion needs a mark, and a fresh one is not enough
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

  Scenario: A tenant marked for deletion gives a service no token at the operator address
    Given "olga" sets the status of tenant "acme" to "deletion_due"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response is the OAuth error "invalid_target"

  @operation:createDeletionConfirmation:404 @operation:createDeletionConfirmation:409
  Scenario: A service cannot confirm before the final deletion has started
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

  @operation:createDeletionConfirmation:403
  Scenario: A service that acts for another service does not confirm in its name
    Given the product "notes" is enabled for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}&audience=wiki
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "received"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic d2lraTp3aWtpLXRlc3Qtc2VjcmV0"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={received}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "wiki-for-notes" uses the bearer token "{exchanged}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "deletion-confirmations", "attributes": { "eventType": "platform.tenant.purge_due" } } }
      """
    When "wiki-for-notes" sends POST "/api/platform/v1/deletion-confirmations" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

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
