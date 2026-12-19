Feature: Delete relationships by filter
  Only the service account of a service of the installation deletes raw
  relationships, in the namespace it writes; `filter[resourceType]` is
  required so a call never empties a namespace by accident. Only
  relationships of resources of the token's organization are deleted.
  Users are refused, and a service whose product was disabled still
  deletes.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" created the team "platform" in "acme"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "touch", "relationship": { "resource": "notes/notebook:nbk_{scenario}", "relation": "owner", "subject": "user:{alice.id}" } }
      ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"

  @operation:deleteRelationships:204
  Scenario: A service deletes the relationships of a deleted resource
    When "notes" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook&filter[resourceId]=nbk_{scenario}" to tenant "acme"
    Then the response status is 204
    And the response has the header "Fundus-ZedToken"
    And the organization "acme" lists no relationship "notes/notebook:nbk_{scenario}#owner@user:{alice.id}"
    And the organization "acme" lists no relationship "notes/notebook:nbk_{scenario}#tenant@tenant:{acme.id}"

  @operation:deleteRelationships:204
  Scenario: Relationships of another organization stay
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "globex"
    And the product "notes" holds a credential for "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [ { "operation": "touch", "relationship": { "resource": "notes/notebook:01900000-001e-7670-8000-0000{scenario}", "relation": "tenant", "subject": "tenant:{globex.id}" } } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    And the product "notes" holds a credential for "acme"
    When "notes" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook&filter[relation]=tenant" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists no relationship "notes/notebook:nbk_{scenario}#tenant@tenant:{acme.id}"
    And the organization "globex" lists the relationship "notes/notebook:01900000-001e-7670-8000-0000{scenario}#tenant@tenant:{globex.id}"

  @operation:deleteRelationships:204
  Scenario: Nothing to delete still answers with a ZedToken
    When "notes" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook&filter[subject]=user:01900000-0000-76e6-8f62-6f6479000000" to tenant "acme"
    Then the response status is 204
    And the response has the header "Fundus-ZedToken"

  @operation:deleteRelationships:204
  Scenario: A service whose product was disabled still deletes its relationships
    Given the product "notes" is not enabled any more for the organization "acme"
    When "notes" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook&filter[resourceId]=nbk_{scenario}" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists no relationship "notes/notebook:nbk_{scenario}#owner@user:{alice.id}"

  @operation:deleteRelationships:403
  Scenario: A service deletes nothing of another service
    Given the product "wiki" is enabled for the organization "acme"
    And the product "wiki" holds a credential for "acme"
    When "wiki" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the organization "acme" lists the relationship "notes/notebook:nbk_{scenario}#owner@user:{alice.id}"

  @operation:deleteRelationships:403
  Scenario: A service deletes nothing outside its namespace
    When "notes" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=team&filter[resourceId]={platform.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the organization "acme" lists the relationship "team:{platform.id}#tenant@tenant:{acme.id}"

  @operation:deleteRelationships:403
  Scenario: A user never deletes raw relationships
    When "alice" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=team&filter[resourceId]={platform.id}" to tenant "acme"
    Then the response status is 403
    And the response content type is "application/vnd.api+json"
    And the response is the error "permission_missing"
    And the response matches the documented schema
    And the organization "acme" lists the relationship "team:{platform.id}#tenant@tenant:{acme.id}"

  @operation:deleteRelationships:400
  Scenario: The resource type is required
    When "notes" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceId]=nbk_{scenario}" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[resourceType]"
    And the response matches the documented schema

  @operation:deleteRelationships:401
  Scenario: Without a credential nothing is deleted
    When I send DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook" to tenant "acme"
    Then the response status is 401

  @operation:deleteRelationships:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    When "notes" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook" to tenant "acme"
    Then the response status is 429
