Feature: List the resources any subject may use
  `GET /authz/subject-resources` lists the ids of the resources of a type the
  subject of `filter[subject]` has a permission on, paged by id. It needs
  `platform.check_access`: holders of `platform.view_access` and the service
  accounts of the services enabled for the tenant. A subject of another
  organization has none.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" created the team "backend" in "acme"
    And the request header "Fundus-Consistency" is "full"

  @operation:listSubjectResources:200
  Scenario: An owner lists what another user may see
    When "alice" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=view&filter[subject]=user:{bob.id}&page[size]=1" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"
    And the response value "/data/0/type" is "subject-resources"
    And the response value "/data/0/id" is "{platform.id}"
    And the response matches the documented schema
    And I remember the response value "/links/next" as "next"
    Given the request header "Fundus-Consistency" is "full"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response value "/data/0/id" is "{backend.id}"
    And the response value "/links/next" is "null"

  @operation:listSubjectResources:200
  @operation:listSubjectResources:401
  Scenario: A service lists what a user of its organization may see, and nothing of others
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Fundus-Consistency" is "full"
    When "notes" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=view&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 200
    And the response has the value "/data/1/id"
    Given the request header "Fundus-Consistency" is "full"
    When "notes" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=view&filter[subject]=user:{gina.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data" is "[]"
    When "notes" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=view&filter[subject]=user:{gina.id}" to tenant "globex"
    Then the response status is 401

  @operation:listSubjectResources:403
  Scenario: A member without platform.view_access may not ask
    When "bob" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=manage&filter[subject]=user:{alice.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listSubjectResources:403
  Scenario: A service whose product is not enabled may not ask
    Given the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=view&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listSubjectResources:400
  Scenario: The subject is required
    When "alice" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=view" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[subject]"
    And the response matches the documented schema

  @operation:listSubjectResources:400
  Scenario: A type the schema does not define is a bad request
    When "alice" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=spaceship&filter[permission]=view&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:listSubjectResources:400
  Scenario: The relations internal to the schema are a bad request, also for the owner
    When "alice" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=role&filter[permission]=grants_platform_view_directory&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:listSubjectResources:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=view&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 401

  @operation:listSubjectResources:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=team&filter[permission]=view&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 429
