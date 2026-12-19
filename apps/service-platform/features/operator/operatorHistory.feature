Feature: Every action of an operator is one event with actor and time
  The history of a tenant in the operator console is built from events
  alone: every creation, rename, suspension, reactivation, new owner
  invitation, reset of the owner's access and every product enabled or
  disabled is one event with the operator as `actor` and the time of the
  action. Who receives these events is not decided here.

  Scenario: The operator's actions on a tenant are events with actor and time
    Given "olga" is signed in as an operator
    And the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Initech", "slug": "initech-{scenario}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 201
    And I remember the response value "/data/id" as "tenantId"
    And the outbox of tenant "{tenantId}" holds 1 "platform.tenant.created" event by the operator "{olga.email}" with a time

    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{tenantId}", "attributes": { "name": "Initech Corp" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{tenantId}"
    Then the response status is 200
    And the outbox of tenant "{tenantId}" holds 1 "platform.tenant.updated" event by the operator "{olga.email}" with a time

    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{tenantId}", "attributes": { "status": "suspended" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{tenantId}"
    Then the response status is 200
    And the outbox of tenant "{tenantId}" holds 2 "platform.tenant.updated" events by the operator "{olga.email}" with a time

    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{tenantId}", "attributes": { "status": "active" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{tenantId}"
    Then the response status is 200
    And the outbox of tenant "{tenantId}" holds 3 "platform.tenant.updated" events by the operator "{olga.email}" with a time

    When "olga" sends POST "/api/platform/v1/tenants/{tenantId}/resend-owner-invitation"
    Then the response status is 200
    And the outbox of tenant "{tenantId}" holds 1 "platform.tenant.owner_invitation_resent" event by the operator "{olga.email}" with a time

    Given the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "paula.{scenario}@mail.test", "reason": "The owner left the company" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{tenantId}/reset-owner-access"
    Then the response status is 200
    And the outbox of tenant "{tenantId}" holds 1 "platform.tenant.owner_access_reset" event by the operator "{olga.email}" with a time

    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "products", "id": "notes", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{tenantId}/products/notes"
    Then the response status is 200
    And the outbox of tenant "{tenantId}" holds 1 "platform.product.enabled" event by the operator "{olga.email}" with a time

    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "products", "id": "notes", "attributes": { "isEnabled": false } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{tenantId}/products/notes"
    Then the response status is 200
    And the outbox of tenant "{tenantId}" holds 1 "platform.product.disabled" event by the operator "{olga.email}" with a time
