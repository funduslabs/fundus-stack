Feature: Evaluate permissions
  Any principal asks SpiceDB whether it holds permissions, 1 to 500 checks
  in one `evaluations` resource; nothing is stored. Asking about another subject
  needs `platform.view_access`, and the answer for a subject of another
  organization is always no.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"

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
    And the response value "/data/attributes/results" is "[{\"allowed\":true},{\"allowed\":false},{\"allowed\":true}]"
    And the response matches the documented schema

  Scenario: An owner evaluates the permissions of another user
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform_view_directory", "subject": "user:{bob.id}" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results/0/allowed" is "true"

  Scenario: A permission is also named by its id
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform.manage_users" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results/0/allowed" is "true"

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
    And the response value "/data/attributes/results" is "[{\"allowed\":true},{\"allowed\":true},{\"allowed\":true}]"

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
    And the response value "/data/attributes/results" is "[{\"allowed\":false},{\"allowed\":false},{\"allowed\":false}]"

  Scenario: The answer follows a permission given a moment ago
    Given "alice" gave the permission "platform.manage_users" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform_manage_users" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results/0/allowed" is "true"

  Scenario: Asking about another subject needs platform.view_access
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "is_owner", "subject": "user:{alice.id}" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 403
    And the response content type is "application/vnd.api+json"
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  Scenario: A permission the schema does not define is a bad request
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "fly" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: At least one check is needed
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400

  Scenario: Without a session nothing is evaluated
    Given the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "member" } ] } } }
      """
    When I send POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "member" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 429

  Scenario: A product asks about the users of its organization
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{alice.id}" },
        { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{bob.id}" }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"allowed\":true},{\"allowed\":false}]"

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
    And the response value "/data/attributes/results" is "[{\"allowed\":false},{\"allowed\":false},{\"allowed\":true}]"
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
    Then the response value "/data/attributes/results" is "[{\"allowed\":true},{\"allowed\":true},{\"allowed\":true}]"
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
    Then the response value "/data/attributes/results" is "[{\"allowed\":false},{\"allowed\":false},{\"allowed\":true}]"

  Scenario: A product that is disabled again is denied for every user, also when another service asks
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{alice.id}" },
        { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{bob.id}" }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"allowed\":true},{\"allowed\":true}]"
    Given the product "notes" is not enabled any more for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{alice.id}" },
        { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{bob.id}" }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"allowed\":false},{\"allowed\":false}]"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "notes_use" },
        { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{bob.id}" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"allowed\":false},{\"allowed\":false}]"
    Given the product "notes" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "notes_use" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"allowed\":true}]"

  Scenario: Enabling a product for another organization grants nothing here
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "notes_use" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response value "/data/attributes/results/0/allowed" is "false"
