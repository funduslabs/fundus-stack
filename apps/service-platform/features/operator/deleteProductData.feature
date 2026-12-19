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

  Scenario: Enabling the product again cancels, and the final deletion waits 30 days after disabling
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
    And "olga" disables the product "notes" of tenant "acme"
    When "olga" enables the product "notes" of tenant "acme"
    Then the response status is 200
    And the response has no value "/data/attributes/dataStatus"
    And the organization "acme" lists the relationship "tenant:{acme.id}#assigned_notes_use@user:{bob.id}"
    When "olga" disables the product "notes" of tenant "acme"
    Then the response value "/data/attributes/dataStatus" is "kept"
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/dataStatus"
    And the response matches the documented schema

  @operation:updateTenantProduct:409
  Scenario: The final deletion is refused for an enabled product and one never disabled
    When "olga" sets the data of the product "notes" of tenant "acme" to "being_deleted"
    Then the response status is 409
    And the response is the error "conflict"
    When "olga" sets the data of the product "wiki" of tenant "acme" to "being_deleted"
    Then the response status is 409

  @operation:createDeletionConfirmation:409 @operation:getDeletionConfirmation:404
  Scenario: A product confirms its deletion only once it has started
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
