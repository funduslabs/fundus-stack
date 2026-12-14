Feature: Change relationships in a product's namespace
  Only product principals write raw relationships: a product with its
  credential, or with the JWT of its caller it forwards. They write only
  in their own namespace (`<namespace>/…`) and their token's
  organization: a `tenant` relation names it, subjects belong to it, and
  every other resource belongs to it or joins it in the same batch.
  Platform relationships change only through resource endpoints, so each
  change emits its event. A batch is one `relationship-updates` resource: atomic, not stored and
  answered with a ZedToken.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"

  Scenario: A product writes the relationships of a new resource
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "owner", "subject": "user:{bob.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    And the response has the header "Fundus-ZedToken"
    And SpiceDB has the relationship "notes/notebook:nbk_{scenario}#owner@user:{bob.id}"
    And SpiceDB has the relationship "notes/notebook:nbk_{scenario}#tenant@tenant:{acme.id}"

  Scenario: A product writes on behalf of its caller with the forwarded JWT
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
    And "bob" sends GET "/api/notes/notebooks/new" to tenant "acme"
    And the stub product received GET "/notes/notebooks/new" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And "notes-for-bob" uses the bearer token "{forwarded}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "reader", "subject": "team:01900000-0003-76e6-8f6e-650000000000#member" } }
      ] } } }
      """
    When "notes-for-bob" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "owner", "subject": "user:{bob.id}" } }
      ] } } }
      """
    When "notes-for-bob" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    And SpiceDB has the relationship "notes/notebook:nbk_{scenario}#owner@user:{bob.id}"

  Scenario: A retried batch is applied once and answered again
    Given the request header "Idempotency-Key" is "batch-{scenario}"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    And I remember the response value "/data/id" as "batch"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "batch-{scenario}"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    And the response value "/data/id" is "{batch}"
    And the response has the header "Fundus-ZedToken"

  Scenario: Creating a relationship that exists fails the whole batch
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "create", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "owner", "subject": "user:{bob.id}" } },
        { "operation": "create", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 409
    And the response content type is "application/vnd.api+json"
    And the response is the error "conflict"
    And the response matches the documented schema
    And SpiceDB has no relationship "notes/notebook:nbk_{scenario}#owner@user:{bob.id}"

  Scenario Outline: A product stays in its namespace and organization
    Given an organization "globex" with the owner "gina"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "<resource>", "relation": "<relation>", "subject": "<subject>" } } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

    Examples:
      | resource                         | relation | subject             |
      | team:tea_{scenario}              | member   | user:{bob.id}       |
      | wiki/page:pag_{scenario}         | tenant   | tenant:{acme.id}    |
      | notes/notebook:nbk_{scenario}    | tenant   | tenant:{globex.id}  |
      | notes/notebook:nbk_{scenario}    | owner    | user:{bob.id}       |
      | notes/notebook:nbk_{scenario}    | tenant   | user:{bob.id}       |

  Scenario: A resource or subject of another organization is refused
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "globex"
    And the product "notes" holds a credential for "globex"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:01900000-001e-7670-8000-0000{scenario}", "relation": "tenant", "subject": "tenant:{globex.id}" } } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "notes/notebook:01900000-001e-7670-8000-0000{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:01900000-001e-7670-8000-0000{scenario}", "relation": "owner", "subject": "user:{bob.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "owner", "subject": "user:{gina.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And SpiceDB has no relationship "notes/notebook:nbk_{scenario}#tenant@tenant:{acme.id}"

  Scenario: An unknown relation of the namespace is a bad request
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "editor", "subject": "user:{bob.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: A user never writes raw relationships
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "team:01900000-0003-7310-8000-000000000000", "relation": "member", "subject": "user:{alice.id}" } } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response content type is "application/vnd.api+json"
    And the response is the error "permission_not_held"
    And the response matches the documented schema
    And SpiceDB has no relationship "team:01900000-0003-7310-8000-000000000000#member@user:{alice.id}"

  Scenario: A malformed batch is a bad request
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "upsert", "relationship": { "resource": "team:01900000-0003-7310-8000-000000000000", "relation": "member", "subject": "user:{alice.id}" } } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Without a credential nothing is written
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "team:01900000-0003-7310-8000-000000000000", "relation": "member", "subject": "user:01900000-0000-7310-8000-000000000000" } } ] } } }
      """
    When I send POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:01900000-001e-7310-8000-000000000000", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 429
