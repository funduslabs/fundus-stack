Feature: List the resources the caller may use
  Any principal lists the ids of the resources of a type it has a
  permission on (SpiceDB `LookupResources`), paged by id. The subject is the
  `sub` of the token; another subject's resources are listed with
  `listSubjectResources`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" created the team "backend" in "acme"
    And the request header "Fundus-Consistency" is "full"

  @smoke @operation:listAuthorizedResources:200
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

  @operation:listAuthorizedResources:200
  Scenario: A member may manage no team
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=team&filter[permission]=manage" to tenant "acme"
    Then the response status is 200
    And the response value "/data" is "[]"

  @operation:listAuthorizedResources:400
  Scenario: No other subject is named here
    When "alice" sends GET "/api/platform/v1/authz/resources?filter[type]=team&filter[permission]=view&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[subject]"
    And the response matches the documented schema

  @operation:listAuthorizedResources:400
  Scenario: A type the schema does not define is a bad request
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=spaceship&filter[permission]=view" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listAuthorizedResources:400
  Scenario: The relations internal to the schema are a bad request
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "alice" created the role "Writers" with the permissions "notes.manage" in "acme"
    And "alice" gave the role "Writers" to "bob" in "acme"
    And the product "notes" is not enabled any more for the organization "acme"
    And the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=tenant&filter[permission]=assigned_notes_use" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=role&filter[permission]=grants_notes_manage" to tenant "acme"
    Then the response status is 400
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=role&filter[permission]=notes_manage" to tenant "acme"
    Then the response status is 400

  @operation:listAuthorizedResources:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/authz/resources?filter[type]=team&filter[permission]=view" to tenant "acme"
    Then the response status is 401

  @operation:listAuthorizedResources:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=team&filter[permission]=view" to tenant "acme"
    Then the response status is 429
