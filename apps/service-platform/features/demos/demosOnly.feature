@replica
Feature: The service for demos reaches nothing but demos
  Whatever the service for demos asks about a tenant without the demo mark, it
  gets the `404` of a tenant that does not exist, and nothing about that tenant
  changes. The mark is read in the transaction that makes the change. The
  service acts in nobody's name there, and no request gives such a tenant a
  filler. This holds if the service has a bug, and also if its key is stolen.

  Background:
    Given the platform has a service for demos
    And an organization "customer" with the owner "alice"

  @operation:getDemoTenant:404 @operation:updateDemoTenant:404
  Scenario: Every request about a customer's tenant is 404 and changes nothing
    Given "olga" is signed in as an operator
    And "olga" sends GET "/api/platform/v1/tenants/{customer.id}"
    And I remember the response header "ETag" as "etag"
    When the service for demos sends GET "/api/platform/v1/demo-tenants/{customer.id}"
    Then the response status is 404
    And the response matches the documented schema
    When the service for demos changes "customer" to '{ "status": "suspended" }'
    Then the response status is 404
    And the response matches the documented schema
    When the service for demos changes "customer" to '{ "status": "deletion_due" }'
    Then the response status is 404
    When the service for demos changes "customer" to '{ "status": "being_deleted" }'
    Then the response status is 404
    When the service for demos changes "customer" to '{ "expiresAt": "2099-01-01T00:00:00.000Z" }'
    Then the response status is 404
    When the service for demos changes "customer" to '{ "phase": "filling" }'
    Then the response status is 404
    When the service for demos changes "customer" to '{ "phase": "closing" }'
    Then the response status is 404
    When the service for demos hands "customer" over to "mallory"
    Then the response status is 404
    When the service for demos sends GET "/api/platform/v1/demo-tenants/01900000-0000-7000-8000-000000000000"
    Then the response status is 404
    When "olga" sends GET "/api/platform/v1/tenants/{customer.id}"
    Then the response status is 200
    And the response header "ETag" is "{etag}"
    And the response value "/data/attributes/isDemo" is "false"
    And the response value "/data/attributes/status" is "active"
    When "alice" sends GET "/api/platform/v1/organization/users" to tenant "customer"
    Then the response status is 200
    And the response does not contain "mallory"

  Scenario: Nobody at a customer can be acted for, and no way gives the customer a filler
    When the service for demos asks for a JWT of "alice" in "customer" for "platform"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    Given the service for demos created the demo "acme" with the invented owner "ida"
    When the service for demos asks for a JWT of "alice" in "acme" for "platform"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    When the service for demos asks for a JWT of "ida" in "customer" for "platform"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    Given the product "notes" is enabled for the organization "customer"
    And the product "notes" holds a credential for "customer"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "tenant:{customer.id}", "relation": "filler", "subject": "service_account:demo" } } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "customer"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the organization "customer" lists no relationship "tenant:{customer.id}#filler@service_account:demo"
    When the service for demos asks for a JWT of "alice" in "customer" for "platform"
    Then the response status is 400

  Scenario: A demo an operator created has a real owner and never a filler
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    When the service for demos sends GET "/api/platform/v1/demo-tenants/{tryout.id}"
    Then the response status is 200
    And the response value "/data/attributes/phase" is "handed_over"
    And the response has no value "/data/relationships"
    When the service for demos asks for a JWT of "bob" in "tryout" for "platform"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    When the service for demos changes "tryout" to '{ "phase": "filling" }'
    Then the response status is 409
    When the service for demos changes "tryout" to '{ "phase": "closing" }'
    Then the response status is 409
    When the service for demos hands "tryout" over to "mallory"
    Then the response status is 409
    And the organization "tryout" lists no relationship "tenant:{tryout.id}#filler@service_account:demo"
