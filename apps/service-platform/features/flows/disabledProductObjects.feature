Feature: A product that is not enabled grants nothing on its own resources
  The authorisation API denies every permission of a product that is not
  enabled for the tenant, also on the objects of the product's own
  definitions, whose permissions need only be intersected with the tenant's
  membership, and also when another service asks. Disabling keeps the
  relationships: enabling again restores the answers without writing them
  again, and other tenants are not affected.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And an organization "globex" with the owner "gina"
    And the organization "globex" has the member "hugo"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And the product "wiki" is enabled for the organization "acme"

  @smoke
  Scenario: Object permissions end with the product and come back with it, in one tenant only
    Given the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_a_{scenario}", "relation": "reader", "subject": "user:{bob.id}" } }
      ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Given the product "notes" holds a credential for "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_b_{scenario}", "relation": "tenant", "subject": "tenant:{globex.id}" } },
        { "operation": "create", "relationship": { "resource": "notes/label:lbl_b_{scenario}", "relation": "reader", "subject": "user:{hugo.id}" } }
      ] } } }
      """
    And "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "read" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "reader" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true}]"
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=notes/label&filter[permission]=read" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/id" is "lbl_a_{scenario}"
    Given the product "notes" is not enabled any more for the organization "acme"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "read" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "reader" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false}]"
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=notes/label&filter[permission]=read" to tenant "acme"
    Then the response status is 200
    And the response value "/data" is "[]"
    Given the product "wiki" holds a credential for "acme"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "read", "subject": "user:{bob.id}" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "reader", "subject": "user:{bob.id}" }
      ] } } }
      """
    When "wiki" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false}]"
    Given the request header "Fundus-Consistency" is "full"
    When "wiki" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=notes/label&filter[permission]=read&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data" is "[]"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_b_{scenario}", "permission": "read" },
        { "resource": "notes/label:lbl_b_{scenario}", "permission": "reader" }
      ] } } }
      """
    When "hugo" sends POST "/api/platform/v1/authz/evaluations" to tenant "globex"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true}]"
    Given the request header "Fundus-Consistency" is "full"
    When "hugo" sends GET "/api/platform/v1/authz/resources?filter[type]=notes/label&filter[permission]=read" to tenant "globex"
    Then the response status is 200
    And the response value "/data/0/id" is "lbl_b_{scenario}"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "notes/label:lbl_a_{scenario}", "permission": "fly" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    Given the product "notes" is enabled for the organization "acme"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "read" },
        { "resource": "notes/label:lbl_a_{scenario}", "permission": "reader" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true}]"
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=notes/label&filter[permission]=read" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/id" is "lbl_a_{scenario}"
