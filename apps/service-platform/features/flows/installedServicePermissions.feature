Feature: The permissions of a service of the installation
  The service account of an installed service belongs to no single
  organization: it is a service of every one and a member of those that
  have its product enabled. The evaluations answer about it only there, and
  only on the resources of the organization of the request, because the same
  account may hold the same permission in another organization.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "acme"

  @smoke @operation:createEvaluation:200
  Scenario: A service holds its own permissions in an organization that has it enabled, and no others
    Given the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count" },
        { "resource": "tenant:{acme.id}", "permission": "platform.check_access" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "read" },
        { "resource": "tenant:{acme.id}", "permission": "platform.manage_users" }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":false}]"

  @operation:createSubjectEvaluation:200
  Scenario: A service that is disabled, not enabled or not installed holds nothing
    Given the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count", "subject": "service_account:notes" },
        { "resource": "tenant:{acme.id}", "permission": "platform.write_relationships", "subject": "service_account:notes" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count", "subject": "service_account:wiki" },
        { "resource": "tenant:{acme.id}", "permission": "platform.write_relationships", "subject": "service_account:wiki" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count", "subject": "service_account:unknown" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false}]"
    Given the product "notes" is not enabled any more for the organization "acme"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count", "subject": "service_account:notes" },
        { "resource": "tenant:{acme.id}", "permission": "platform.write_relationships", "subject": "service_account:notes" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count", "subject": "service_account:wiki" },
        { "resource": "tenant:{acme.id}", "permission": "platform.write_relationships", "subject": "service_account:wiki" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count", "subject": "service_account:unknown" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false}]"
    Given the product "notes" holds a credential for "acme"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count" },
        { "resource": "tenant:{acme.id}", "permission": "platform.write_relationships" },
        { "resource": "tenant:{acme.id}", "permission": "service" }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false}]"

  @smoke @operation:createEvaluation:200
  Scenario: A service enabled in two organizations holds nothing in one with its token for the other
    Given the product "notes" is enabled for the organization "globex"
    Given the product "notes" holds a credential for "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_b_{scenario}", "relation": "tenant", "subject": "tenant:{globex.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    Then the response status is 201
    Given the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count" },
        { "resource": "notes/label:lbl_b_{scenario}", "permission": "count" },
        { "resource": "notes/label:lbl_b_{scenario}", "permission": "tenant" },
        { "resource": "tenant:{acme.id}", "permission": "platform.check_access" },
        { "resource": "tenant:{globex.id}", "permission": "platform.check_access" },
        { "resource": "tenant:{globex.id}", "permission": "member" },
        { "resource": "product_namespace:notes", "permission": "write" },
        { "resource": "product:notes", "permission": "principal" }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false}]"
    Given the product "notes" holds a credential for "globex"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count" },
        { "resource": "notes/label:lbl_b_{scenario}", "permission": "count" }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/evaluations" to tenant "globex"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":true}]"

  @operation:createSubjectEvaluation:200
  Scenario: Nobody learns that another organization has a service enabled
    Given the product "wiki" is enabled for the organization "globex"
    And the product "notes" is enabled for the organization "globex"
    Given the product "notes" holds a credential for "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_b_{scenario}", "relation": "tenant", "subject": "tenant:{globex.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    Then the response status is 201
    Given the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "member", "subject": "service_account:wiki" },
        { "resource": "tenant:{globex.id}", "permission": "member", "subject": "service_account:wiki" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count", "subject": "service_account:wiki" },
        { "resource": "notes/label:lbl_b_{scenario}", "permission": "count", "subject": "service_account:wiki" },
        { "resource": "tenant:{globex.id}", "permission": "member", "subject": "service_account:notes" },
        { "resource": "notes/label:lbl_b_{scenario}", "permission": "count", "subject": "service_account:notes" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false}]"

  @operation:createSubjectEvaluation:200
  Scenario: A removed user holds nothing any more, also with a token that is still valid and a right given directly
    Given the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "reader", "subject": "user:{bob.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "read", "subject": "user:{bob.id}" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "reader", "subject": "user:{bob.id}" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true}]"
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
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
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "read" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "reader" }
      ] } } }
      """
    When "bob-through-notes" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true}]"
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "notes/label:lbl_a_{scenario}", "permission": "reader" } ] } } }
      """
    When "bob-through-notes" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 401
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "read", "subject": "user:{bob.id}" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "reader", "subject": "user:{bob.id}" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false}]"

  @operation:createSubjectEvaluation:200
  Scenario: Every check of a mixed request gets its own answer
    Given the product "notes" is enabled for the organization "globex"
    Given the product "notes" holds a credential for "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_b_{scenario}", "relation": "tenant", "subject": "tenant:{globex.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    Then the response status is 201
    Given the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "member", "subject": "user:{bob.id}" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count", "subject": "service_account:wiki" },
        { "resource": "notes/label:lbl_b_{scenario}", "permission": "count", "subject": "service_account:notes" },
        { "resource": "tenant:{acme.id}", "permission": "member", "subject": "user:{gina.id}" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "count", "subject": "service_account:notes" },
        { "resource": "tenant:{acme.id}", "permission": "member", "subject": "service_account:notes#self" },
        { "resource": "tenant:{acme.id}", "permission": "platform.manage_users", "subject": "user:{bob.id}" },
        { "resource": "tenant:{acme.id}", "permission": "member", "subject": "service_account:notes" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":true}]"

  @operation:listAuthorizedResources:200
  Scenario: The lists of resources name none for a service
    Given the product "notes" is enabled for the organization "globex"
    Given the product "notes" holds a credential for "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_b_{scenario}", "relation": "tenant", "subject": "tenant:{globex.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    Then the response status is 201
    Given the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Fundus-Consistency" is "full"
    When "notes" sends GET "/api/platform/v1/authz/resources?filter[type]=notes/label&filter[permission]=count" to tenant "acme"
    Then the response status is 200
    And the response value "/data" is "[]"
