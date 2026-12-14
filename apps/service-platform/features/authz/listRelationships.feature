Feature: List relationships
  Admins with `platform.view_access` read the relationships of their
  organization in every namespace, the platform's base schema included,
  for debugging and reconciling. Relationships of other organizations are
  never listed.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" added "bob" to the team "platform" in "acme"
    And the request header "Fundus-Consistency" is "full"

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

  Scenario: A sparse fieldset keeps the named attributes
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[subject]=user:{bob.id}&fields[relationships]=relation" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/attributes" is "{\"relation\":\"member\"}"
    And the response matches the documented schema

  Scenario: One cursor at a time
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team&page[after]=WyJhIl0&page[before]=WyJiIl0" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "page[before]"

  Scenario: A member without platform.view_access is refused
    When "bob" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  Scenario: A malformed filter is a bad request
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=Team!" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=team" to tenant "acme"
    Then the response status is 429

  Scenario: A product reads only its own namespace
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
