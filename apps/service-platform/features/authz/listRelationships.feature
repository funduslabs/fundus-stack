Feature: List relationships
  Admins with `platform.view_access` read the relationships of their
  organization in every namespace, the platform's base schema included,
  for debugging and reconciling. A service reads only the namespace it
  writes. Relationships of other organizations are never listed.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" added "bob" to the team "platform" in "acme"
    And the request header "Fundus-Consistency" is "full"

  @operation:listRelationships:200
  Scenario: An owner reads the relationships of a team
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team&filter[resourceId]={platform.id}" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"
    And the response body contains:
      """
      { "data": [
        {
          "type": "relationships",
          "id": "team:{platform.id}#member@user:{bob.id}",
          "attributes": { "resource": "team:{platform.id}", "relation": "member", "subject": "user:{bob.id}" }
        },
        {
          "type": "relationships",
          "id": "team:{platform.id}#tenant@tenant:{acme.id}",
          "attributes": { "resource": "team:{platform.id}", "relation": "tenant", "subject": "tenant:{acme.id}" }
        }
      ] }
      """
    And the response matches the documented schema

  @operation:listRelationships:200
  Scenario: Relationships are found by subject and paged
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[subject]=user:{bob.id}&page[size]=1" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes/resource" is "team:{platform.id}"
    And I remember the response value "/links/next" as "next"
    Given the request header "Fundus-Consistency" is "full"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response value "/data/0/attributes/resource" is "tenant:{acme.id}"
    And I remember the response value "/links/prev" as "previous"
    Given the request header "Fundus-Consistency" is "full"
    When "alice" sends GET "{previous}" to tenant "acme"
    Then the response value "/data/0/attributes/resource" is "team:{platform.id}"
    And the response value "/links/prev" is "null"

  @operation:listRelationships:200
  Scenario: A sparse fieldset keeps the named attributes
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[subject]=user:{bob.id}&fields[relationships]=relation" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes" is "{\"relation\":\"member\"}"
    And the response matches the documented schema

  @operation:listRelationships:200
  Scenario: A role's permission is listed with its wildcard subjects
    Given "alice" created the role "Leads" with the permissions "platform.manage_teams" in "acme"
    And the request header "Fundus-Consistency" is "full"
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=role&filter[resourceId]={Leads.id}&filter[relation]=platform_manage_teams" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/id" is "role:{Leads.id}#platform_manage_teams@service_account:*"
    And the response value "/data/1/id" is "role:{Leads.id}#platform_manage_teams@user:*"
    And the response value "/data/1/attributes/subject" is "user:*"
    And the response has no value "/data/2"
    And the response matches the documented schema

  @operation:listRelationships:200
  Scenario: A permission of a customer service is listed with the slash in its id
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And the customer service "x-invoices" of "acme" declares the permissions "approve"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "x-invoices.approve" } ] }
      """
    And "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    And the request header "Fundus-Consistency" is "full"
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=customer_permission&filter[resourceId]={acme.id}/x-invoices/approve&filter[relation]=assignee" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/id" is "customer_permission:{acme.id}/x-invoices/approve#assignee@user:{bob.id}"
    And the response value "/data/0/attributes/resource" is "customer_permission:{acme.id}/x-invoices/approve"
    And the response matches the documented schema

  @operation:listRelationships:400
  Scenario: One cursor at a time
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team&page[after]=WyJhIl0&page[before]=WyJiIl0" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "page[before]"

  @operation:listRelationships:403
  Scenario: A member without platform.view_access is refused
    When "bob" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listRelationships:400
  Scenario: A malformed filter is a bad request
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=Team!" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listRelationships:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 401

  @operation:listRelationships:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 429

  @operation:listRelationships:200 @operation:listRelationships:403
  Scenario: A service reads only its own namespace
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    And the request header "Fundus-Consistency" is "full"
    When "notes" sends GET "/api/platform/v1/authz/relationships" to tenant "acme"
    Then the response status is 200
    And the response body contains:
      """
      { "data": [
        {
          "type": "relationships",
          "attributes": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" }
        }
      ] }
      """
    And the response has no value "/data/1"
    When "notes" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    Given the product "wiki" is enabled for the organization "acme"
    And the product "wiki" holds a credential for "acme"
    And the request header "Fundus-Consistency" is "full"
    When "wiki" sends GET "/api/platform/v1/authz/relationships" to tenant "acme"
    Then the response status is 200
    And the response value "/data" is "[]"
    When "wiki" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"

  @operation:listRelationships:200 @operation:listRelationships:403
  Scenario: A user's JWT reads what its user may, whichever service exchanged it
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "bob" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then I remember the response value "/access_token" as "exchanged"
    Given "bob-through-notes" uses the bearer token "{exchanged}"
    When "bob-through-notes" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
