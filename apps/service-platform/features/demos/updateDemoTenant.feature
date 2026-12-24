@replica
Feature: The service for demos runs the life of a demo
  `PATCH /demo-tenants/{id}` changes the status of a demo by the rules for
  operators, moves its end date and moves its phase forward, at the internal
  address and without any operator. The events name the service as the actor.

  Background:
    Given the platform has a service for demos

  @operation:updateDemoTenant:200 @operation:updateDemoTenant:409
  Scenario: A demo is suspended, reactivated, extended, marked for deletion and finally deleted without an operator
    Given the service for demos created the demo "acme" with the invented owner "ida"
    When the service for demos changes "acme" to '{ "status": "suspended" }'
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/attributes/status" is "suspended"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/status" is "suspended"
    And the internal subscriber delivery value "/tenantId" is "{acme.id}"
    And the internal subscriber delivery value "/actor/type" is "service_account"
    And the internal subscriber delivery value "/actor/id" is "demo"
    When the service for demos asks for a JWT of "ida" in "acme" for "platform"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    When the service for demos changes "acme" to '{ "status": "active" }'
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    When the service for demos changes "acme" to '{ "expiresAt": "2099-06-01T00:00:00.000Z" }'
    Then the response status is 200
    And the response value "/data/attributes/expiresAt" is "2099-06-01T00:00:00.000Z"
    When the service for demos changes "acme" to '{ "status": "being_deleted" }'
    Then the response status is 409
    And the response matches the documented schema
    And the response is the error "conflict"
    When the service for demos changes "acme" to '{ "status": "deletion_due" }'
    Then the response status is 200
    And the response has the value "/data/attributes/finalDeletionAllowedAt"
    Given 1500 milliseconds pass
    When the service for demos changes "acme" to '{ "status": "being_deleted" }'
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "being_deleted"
    And the response has the value "/data/attributes/unconfirmedServices/0"

  @operation:updateDemoTenant:412 @operation:updateDemoTenant:422 @operation:updateDemoTenant:428
  Scenario: A change needs the current version and attributes that fit together
    Given the service for demos created the demo "acme" with the invented owner "ida"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "id": "{acme.id}", "attributes": { "status": "suspended" } } }
      """
    When the service for demos sends PATCH "/api/platform/v1/demo-tenants/{acme.id}"
    Then the response status is 428
    And the response matches the documented schema
    Given the request header "If-Match" is "stale"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "id": "{acme.id}", "attributes": { "status": "suspended" } } }
      """
    When the service for demos sends PATCH "/api/platform/v1/demo-tenants/{acme.id}"
    Then the response status is 412
    And the response matches the documented schema
    When the service for demos changes "acme" to '{ "status": "suspended", "phase": "closing" }'
    Then the response status is 422
    And the response matches the documented schema
    And the error source pointer is "/data/attributes/status"
    When the service for demos changes "acme" to '{ "owner": { "email": "paula@mail.test", "displayName": "Paula" } }'
    Then the response status is 422
    And the error source pointer is "/data/attributes/owner"
    When the service for demos changes "acme" to '{ "phase": "handed_over", "expiresAt": "2099-01-01T00:00:00.000Z" }'
    Then the response status is 422
    And the error source pointer is "/data/attributes/owner"
    When the service for demos changes "acme" to '{ "phase": "handed_over", "owner": { "email": "paula@mail.test", "displayName": "Paula" } }'
    Then the response status is 422
    And the error source pointer is "/data/attributes/expiresAt"
    When the service for demos changes "acme" to '{ "phase": "handed_over", "expiresAt": "2099-01-01T00:00:00.000Z", "owner": { "email": "paula@example.com", "displayName": "Paula" } }'
    Then the response status is 422
    And the error source pointer is "/data/attributes/owner/email"
    When the service for demos changes "acme" to '{ "expiresAt": "2020-01-01T00:00:00.000Z" }'
    Then the response status is 422
    And the error source pointer is "/data/attributes/expiresAt"
    When the service for demos sends GET "/api/platform/v1/demo-tenants/{acme.id}"
    Then the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/phase" is "filling"
