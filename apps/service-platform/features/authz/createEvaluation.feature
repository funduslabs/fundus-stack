Feature: Evaluate permissions of the caller
  Any principal asks SpiceDB whether it itself holds permissions, 1 to 500
  checks in one `evaluations` resource; nothing is stored. The subject is the
  `sub` of the token; other subjects are asked about with
  `createSubjectEvaluation`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"

  @smoke @operation:createEvaluation:200
  Scenario: A member evaluates its own permissions
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "platform_view_directory" },
        { "resource": "tenant:{acme.id}", "permission": "platform_manage_users" },
        { "resource": "user:{bob.id}", "permission": "view" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/vnd.api+json"
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":true}]"
    And the response matches the documented schema

  @operation:createEvaluation:200
  Scenario: A permission is also named by its id
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform.manage_users" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results/0/isAllowed" is "true"

  @operation:createEvaluation:200
  Scenario: The owner holds the permissions that run code or register services
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "platform.manage_modules" },
        { "resource": "tenant:{acme.id}", "permission": "platform.develop_modules" },
        { "resource": "tenant:{acme.id}", "permission": "platform.manage_services" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true},{\"isAllowed\":true}]"

  @operation:createEvaluation:200
  Scenario: An admin does not hold them until they are assigned
    Given the organization "acme" has the admin "carol"
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "platform.manage_modules" },
        { "resource": "tenant:{acme.id}", "permission": "platform.develop_modules" },
        { "resource": "tenant:{acme.id}", "permission": "platform.manage_services" }
      ] } } }
      """
    When "carol" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false}]"

  @operation:createEvaluation:200
  Scenario: The answer follows a permission given a moment ago
    Given "alice" gave the permission "platform.manage_users" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform_manage_users" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results/0/isAllowed" is "true"

  @operation:createEvaluation:400
  Scenario: A check names no subject, also not the caller itself
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "is_owner", "subject": "user:{alice.id}" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createEvaluation:400
  Scenario: A permission the schema does not define is a bad request
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "fly" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createEvaluation:400
  Scenario Outline: The relations internal to the schema are a bad request, also while their product is not enabled
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "alice" created the role "Writers" with the permissions "notes.manage" in "acme"
    And "alice" gave the role "Writers" to "bob" in "acme"
    And the product "notes" is not enabled any more for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "notes_use" },
        { "resource": "<resource>", "permission": "<permission>" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

    Examples:
      | resource             | permission                 |
      | tenant:{acme.id}     | assigned_notes_use         |
      | role:{Writers.id}    | notes_manage               |
      | role:{Writers.id}    | notes.manage               |
      | role:{Writers.id}    | grants_notes_manage        |
      | role:{Writers.id}    | grants_platform_view_directory |

  @operation:createEvaluation:400
  Scenario: At least one check is needed
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400

  @operation:createEvaluation:401
  Scenario: Without a session nothing is evaluated
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "member" } ] } } }
      """
    When I send POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 401

  @operation:createEvaluation:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "member" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 429

  @operation:createEvaluation:200
  Scenario: The authorisation API denies the permissions of a product that is not enabled, also to the owner
    Given "alice" gave the permission "platform.manage_users" to "bob" in "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "notes_use" },
        { "resource": "tenant:{acme.id}", "permission": "notes_manage" },
        { "resource": "tenant:{acme.id}", "permission": "platform_manage_users" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":true}]"
    Given the product "notes" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "notes_use" },
        { "resource": "tenant:{acme.id}", "permission": "notes_manage" },
        { "resource": "tenant:{acme.id}", "permission": "platform_manage_users" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true},{\"isAllowed\":true}]"
    Given the product "notes" is not enabled any more for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "notes_use" },
        { "resource": "tenant:{acme.id}", "permission": "notes_manage" },
        { "resource": "tenant:{acme.id}", "permission": "platform_manage_users" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":true}]"

  @operation:createEvaluation:200
  Scenario: Enabling a product for another organization grants nothing here
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "notes_use" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results/0/isAllowed" is "false"
