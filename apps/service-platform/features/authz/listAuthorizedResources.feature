Feature: List the resources a subject may use
  Any principal lists the ids of the resources of a type it has a
  permission on (SpiceDB `LookupResources`), paged by id. Asking about
  another subject needs `platform.view_access`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" created the team "backend" in "acme"
    And the request header "Fundus-Consistency" is "full"

  Scenario: A member lists the teams it may see
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=team&filter[permission]=view&page[size]=1" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"
    And the response value "/data/0/id" is "{platform.id}"
    And the response matches the documented schema
    And I remember the response value "/links/next" as "next"
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response value "/data/0/id" is "{backend.id}"
    And the response has no value "/data/1"
    And the response value "/links/next" is "null"

  Scenario: A member may manage no team
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=team&filter[permission]=manage" to tenant "acme"
    Then the response status is 200
    And the response value "/data" is "[]"

  Scenario: An owner lists what another user may see
    When "alice" sends GET "/api/platform/v1/authz/resources?filter[type]=user&filter[permission]=view&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 200
    And the response has the value "/data/1/id"

  Scenario: Asking about another subject needs platform.view_access
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=team&filter[permission]=manage&filter[subject]=user:{alice.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  Scenario: A type the schema does not define is a bad request
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=spaceship&filter[permission]=view" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/authz/resources?filter[type]=team&filter[permission]=view" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=team&filter[permission]=view" to tenant "acme"
    Then the response status is 429
