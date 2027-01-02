Feature: The authorisation API answers about the resources of the organization
  The checks and the lists of the authorisation API name only resources of
  the organization of the request and those of the definitions that no
  organization owns, such as the products of the installation. Every other
  resource is answered like one that does not exist.

  Background:
    Given an organization "globex" with the owner "gina"
    And an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    When "gina" sends GET "/api/platform/v1/organization/roles?filter[builtIn]=member" to tenant "globex"
    Then I remember the response value "/data/0/id" as "globexMember"
    When "alice" sends GET "/api/platform/v1/organization/roles?filter[builtIn]=member" to tenant "acme"
    Then I remember the response value "/data/0/id" as "acmeMember"

  @smoke @operation:listAuthorizedResources:200
  Scenario: A member lists the roles of its organization, also page by page
    Given "alice" created the role "Readers" with the permissions "platform.view_access" in "acme"
    And "alice" gave the role "Readers" to "bob" in "acme"
    And the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=role&filter[permission]=assignee&page[size]=100" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{acmeMember}, {Readers.id}" in this order
    And the response value "/links/next" is "null"
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=role&filter[permission]=assignee&page[size]=1" to tenant "acme"
    Then the response lists the resources "{acmeMember}" in this order
    And the response value "/links/prev" is "null"
    And I remember the response value "/links/next" as "next"
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "{Readers.id}" in this order
    And the response value "/links/next" is "null"
    And I remember the response value "/links/prev" as "previous"
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "{previous}" to tenant "acme"
    Then the response lists the resources "{acmeMember}" in this order
    And the response value "/links/prev" is "null"

  @operation:listSubjectResources:200
  Scenario: An owner and a service list the roles a member has in the organization
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Fundus-Consistency" is "full"
    When "alice" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=role&filter[permission]=assignee&filter[subject]=user:{bob.id}&page[size]=100" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{acmeMember}" in this order
    Given the request header "Fundus-Consistency" is "full"
    When "notes" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=role&filter[permission]=assignee&filter[subject]=user:{bob.id}&page[size]=100" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{acmeMember}" in this order

  @smoke @operation:createEvaluation:200
  Scenario: A role outside the organization is answered like one that does not exist
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "role:{globexMember}", "permission": "assignee" },
        { "resource": "role:01900000-0000-7000-8000-000000000000", "permission": "assignee" },
        { "resource": "role:{acmeMember}", "permission": "assignee" },
        { "resource": "tenant:{globex.id}", "permission": "member" },
        { "resource": "tenant:{acme.id}", "permission": "member" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":true}]"

  @operation:createSubjectEvaluation:200
  Scenario: Checks about another subject are answered the same way
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "role:{acmeMember}", "permission": "assignee", "subject": "user:{bob.id}" },
        { "resource": "role:{globexMember}", "permission": "assignee", "subject": "user:{bob.id}" },
        { "resource": "role:{acmeMember}", "permission": "assignee", "subject": "user:{gina.id}" },
        { "resource": "role:01900000-0000-7000-8000-000000000000", "permission": "assignee", "subject": "user:{bob.id}" },
        { "resource": "product:notes", "permission": "principal", "subject": "user:{bob.id}" },
        { "resource": "user:{bob.id}", "permission": "view", "subject": "user:{alice.id}" }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":true},{\"isAllowed\":true}]"

  @operation:createEvaluation:200
  @operation:listAuthorizedResources:200
  Scenario: A resource of a product that moved to another organization is answered there only
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:stays_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "create", "relationship": { "resource": "notes/label:stays_{scenario}", "relation": "reader", "subject": "user:{bob.id}" } },
        { "operation": "create", "relationship": { "resource": "notes/label:moves_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } },
        { "operation": "create", "relationship": { "resource": "notes/label:moves_{scenario}", "relation": "reader", "subject": "user:{bob.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=notes/label&filter[permission]=reader" to tenant "acme"
    Then the response lists the resources "moves_{scenario}, stays_{scenario}" in this order
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "delete", "relationship": { "resource": "notes/label:moves_{scenario}", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the product "notes" holds a credential for "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "create", "relationship": { "resource": "notes/label:moves_{scenario}", "relation": "tenant", "subject": "tenant:{globex.id}" } }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    Then the response status is 201
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=notes/label&filter[permission]=reader" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "stays_{scenario}" in this order
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "notes/label:stays_{scenario}", "permission": "reader" },
        { "resource": "notes/label:moves_{scenario}", "permission": "reader" },
        { "resource": "notes/label:missing_{scenario}", "permission": "reader" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":false}]"

  @operation:createEvaluation:200
  @operation:listAuthorizedResources:200
  Scenario: The products of the installation belong to no organization and are answered all the same
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [
        { "resource": "product:notes", "permission": "principal" },
        { "resource": "product:unknown", "permission": "principal" }
      ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false}]"
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=product&filter[permission]=principal&page[size]=100" to tenant "acme"
    Then the response status is 200
    And the response contains "\"id\":\"notes\""

  @operation:createEvaluation:400
  Scenario Outline: A permission the schema does not define is a bad request, whatever the resource
    Given "gina" created the team "theirs" in "globex"
    And "alice" created the team "ours" in "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "<resource>", "permission": "fly" } ] } } }
      """
    When "bob" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

    Examples:
      | resource                                  |
      | team:{ours.id}                            |
      | team:{theirs.id}                          |
      | team:01900000-0000-7000-8000-000000000000 |

  @operation:createSubjectEvaluation:200
  Scenario: A check SpiceDB cannot finish is answered like any other outside the organization
    Given "gina" created 60 teams inside each other in "globex", the outermost is "deep"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "team:{deep.id}", "permission": "all_members" } ] } } }
      """
    When "gina" sends POST "/api/platform/v1/authz/evaluations" to tenant "globex"
    Then the response status is 400
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "team:{deep.id}", "permission": "all_members", "subject": "user:{bob.id}" },
        { "resource": "team:{deep.id}", "permission": "all_members", "subject": "service_account:notes" },
        { "resource": "team:01900000-0000-7000-8000-000000000000", "permission": "all_members", "subject": "user:{bob.id}" }
      ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false},{\"isAllowed\":false}]"

  @operation:listAuthorizedResources:200
  Scenario: A long list has only the resources of the organization, on every page
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And the product "notes" holds a credential for "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body has the operation "create" for "tenant@tenant:{acme.id}, reader@user:{bob.id}" of the labels 100 to 599
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body has the operation "create" for "tenant@tenant:{acme.id}, reader@user:{bob.id}" of the labels 600 to 649
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body has the operation "delete" for "tenant@tenant:{acme.id}" of the labels 102 to 647
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 201
    Given the product "notes" holds a credential for "globex"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body has the operation "create" for "tenant@tenant:{globex.id}" of the labels 300 to 647
    When "notes" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    Then the response status is 201
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "/api/platform/v1/authz/resources?filter[type]=notes/label&filter[permission]=reader&page[size]=2" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "l100_{scenario}, l101_{scenario}" in this order
    And I remember the response value "/links/next" as "next"
    Given the request header "Fundus-Consistency" is "full"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "l648_{scenario}, l649_{scenario}" in this order
    And the response value "/links/next" is "null"
