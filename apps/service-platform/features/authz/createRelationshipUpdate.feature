Feature: Change relationships in a service's namespace
  Only the service account of a service of the installation writes raw
  relationships: it holds `platform.write_relationships` in every tenant
  and is the `writer` of the namespace of its slug, both as SpiceDB
  relationships. It writes only in that namespace (`<namespace>/…`) and its
  token's organization: a `tenant` relation names it, subjects belong to it,
  and every other resource belongs to it or joins it in the same batch.
  A user's JWT writes nothing, whichever service exchanged it, and no token
  writes the platform's own definitions. Platform relationships change only
  through resource endpoints, so each change emits its event. A batch is one
  `relationship-updates` resource: atomic, not stored and answered with a
  ZedToken.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"

  @operation:createRelationshipUpdate:201
  Scenario: A service writes the relationships of a new resource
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

  @operation:createRelationshipUpdate:403
  Scenario Outline: A user's JWT writes nothing, whichever service exchanged it (<service>)
    # The owner holds every permission of the organization, and still writes nothing.
    Given the product "<service>" is enabled for the organization "acme"
    And "alice" sends GET "/api/<service>/items" to tenant "acme"
    And the stub product received GET "/<service>/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "<authorization>"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And I remember the response value "/access_token" as "exchanged"
    Given "forwarded-jwt" uses the bearer token "{forwarded}"
    And "exchanged-jwt" uses the bearer token "{exchanged}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    When "forwarded-jwt" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    When "exchanged-jwt" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    When "exchanged-jwt" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And SpiceDB has no relationship "notes/notebook:nbk_{scenario}#tenant@tenant:{acme.id}"

    Examples:
      | service | authorization                          |
      | notes   | Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ= |
      | wiki    | Basic d2lraTp3aWtpLXRlc3Qtc2VjcmV0     |

  @operation:createRelationshipUpdate:403
  Scenario: A service writes nothing in the namespace of another service
    Given the product "wiki" is enabled for the organization "acme"
    And the product "wiki" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    When "wiki" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And SpiceDB has no relationship "notes/notebook:nbk_{scenario}#tenant@tenant:{acme.id}"

  @operation:createRelationshipUpdate:403
  Scenario: SpiceDB alone says which namespace a service writes
    Given SpiceDB loses the relationship "product_namespace:notes#writer@service_account:notes" until the scenario ends
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"

  @operation:createRelationshipUpdate:403
  Scenario: SpiceDB alone says that a service may write
    Given SpiceDB loses the relationship "tenant:{acme.id}#service@service_account:notes" until the scenario ends
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @replica @operation:createRelationshipUpdate:201
  Scenario: A tenant and a namespace that lack the relationships of a service get them at the next start
    Given SpiceDB loses the relationship "tenant:{acme.id}#service@service_account:notes" until the scenario ends
    And SpiceDB loses the relationship "product_namespace:notes#writer@service_account:notes" until the scenario ends
    When the requests of the scenario go to a second replica of the service
    Then SpiceDB has the relationship "tenant:{acme.id}#service@service_account:notes"
    And SpiceDB has the relationship "product_namespace:notes#writer@service_account:notes"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201

  @operation:createRelationshipUpdate:201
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

  @operation:createRelationshipUpdate:409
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

  @operation:createRelationshipUpdate:403
  Scenario Outline: A service stays in its namespace and organization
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
      | tenant:{acme.id}                 | owner    | user:{bob.id}       |
      | tenant:{acme.id}                 | service  | service_account:notes |
      | product_namespace:wiki           | writer   | service_account:notes |
      | delegation:del_{scenario}        | delegate | service_account:notes |

  @operation:createRelationshipUpdate:403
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

  @operation:createRelationshipUpdate:400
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

  @operation:createRelationshipUpdate:403
  Scenario: A user never writes raw relationships
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "team:01900000-0003-7310-8000-000000000000", "relation": "member", "subject": "user:{alice.id}" } } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response content type is "application/vnd.api+json"
    And the response is the error "permission_missing"
    And the response matches the documented schema
    And SpiceDB has no relationship "team:01900000-0003-7310-8000-000000000000#member@user:{alice.id}"

  @operation:createRelationshipUpdate:400
  Scenario: A malformed batch is a bad request
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "upsert", "relationship": { "resource": "team:01900000-0003-7310-8000-000000000000", "relation": "member", "subject": "user:{alice.id}" } } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createRelationshipUpdate:401
  Scenario: Without a credential nothing is written
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "team:01900000-0003-7310-8000-000000000000", "relation": "member", "subject": "user:01900000-0000-7310-8000-000000000000" } } ] } } }
      """
    When I send POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 401

  @operation:createRelationshipUpdate:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:01900000-001e-7310-8000-000000000000", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 429
