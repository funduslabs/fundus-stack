Feature: Resources of customer services
  A customer service cannot add definitions to the SpiceDB schema, so its
  resources (`x-invoices/invoice:42`) are objects of one generic definition,
  `customer_resource`, with the relations `owner`, `editor`, `viewer` and
  `parent`: `manage` is for owners, `edit` also for editors, `view` also for
  viewers, each also through the parent. The account the customer service is
  registered with writes, reads and deletes only the resources of its slug in
  its own organization and asks about other subjects; it never sees the
  internal form, whose id names the tenant, so the same slug in two
  organizations never shares a resource.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "dave"
    And an organization "globex" with the owner "gary"
    And the organization "globex" has the member "gina"
    And the organization "globex" has the service account "globexInvoices"
    And "gary" registered the customer service "x-invoices" in "globex" for the service account "globexInvoices"
    And the organization "acme" has the service account "invoices"
    And "alice" registered the customer service "x-invoices" in "acme" for the service account "invoices"
    And "alice" created the team "accounting" in "acme"
    And "alice" created the team "payables" inside "accounting" in "acme"
    And "alice" added "dave" to the team "payables" in "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "x-invoices/invoice:42", "relation": "parent", "subject": "x-invoices/cost_centre:7" } },
        { "operation": "touch", "relationship": { "resource": "x-invoices/cost_centre:7", "relation": "editor", "subject": "team:{accounting.id}#all_members" } },
        { "operation": "touch", "relationship": { "resource": "x-invoices/invoice:43", "relation": "editor", "subject": "user:{bob.id}" } },
        { "operation": "touch", "relationship": { "resource": "x-invoices/invoice:43", "relation": "owner", "subject": "user:{alice.id}" } }
      ] } } }
      """
    And "invoices" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"

  @operation:createRelationshipUpdate:201
  Scenario: The account of a customer service writes its resources, held in a form that names the tenant
    Then SpiceDB has the relationship "customer_resource:{acme.id}/x-invoices/invoice/42#parent@customer_resource:{acme.id}/x-invoices/cost_centre/7"
    And SpiceDB has the relationship "customer_resource:{acme.id}/x-invoices/invoice/43#editor@user:{bob.id}"
    And SpiceDB has the relationship "customer_resource:{acme.id}/x-invoices/invoice/42#tenant@tenant:{acme.id}"
    And SpiceDB has the relationship "customer_resource:{acme.id}/x-invoices/cost_centre/7#tenant@tenant:{acme.id}"
    And the SpiceDB schema does not define "x_invoices"

  @operation:createSubjectEvaluation:200
  Scenario: An editor edits but does not manage, also through a subteam and the parent
    Given the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "x-invoices/invoice:42", "permission": "edit", "subject": "user:{dave.id}" },
        { "resource": "x-invoices/invoice:42", "permission": "view", "subject": "user:{dave.id}" },
        { "resource": "x-invoices/invoice:42", "permission": "manage", "subject": "user:{dave.id}" },
        { "resource": "x-invoices/invoice:43", "permission": "edit", "subject": "user:{bob.id}" },
        { "resource": "x-invoices/invoice:43", "permission": "manage", "subject": "user:{bob.id}" },
        { "resource": "x-invoices/invoice:43", "permission": "manage", "subject": "user:{alice.id}" },
        { "resource": "x-invoices/invoice:42", "permission": "edit", "subject": "user:{bob.id}" }
      ] } } }
      """
    When "invoices" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":true},{\"isAllowed\":false}]"

  Scenario: The same slug in another organization shares no resource
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "x-invoices/invoice:42", "relation": "owner", "subject": "user:{gina.id}" } }
      ] } } }
      """
    When "globexInvoices" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "globex"
    Then the response status is 201
    Given the request header "Fundus-Consistency" is "full"
    When "invoices" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=x-invoices/invoice&filter[resourceId]=42" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/attributes/resource" is "x-invoices/invoice:42"
    And the response value "/data/0/attributes/relation" is "parent"
    And the response value "/data/0/attributes/subject" is "x-invoices/cost_centre:7"
    And the response matches the documented schema
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "x-invoices/invoice:42", "permission": "edit", "subject": "user:{gina.id}" },
        { "resource": "x-invoices/invoice:42", "permission": "manage", "subject": "user:{gina.id}" }
      ] } } }
      """
    When "invoices" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":false}]"

  Scenario: A user lists the resources of a customer service it may use
    Given the request header "Fundus-Consistency" is "full"
    When "dave" sends GET "/api/platform/v1/authz/resources?filter[type]=x-invoices/invoice&filter[permission]=edit" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "42" in this order
    Given the request header "Fundus-Consistency" is "full"
    When "invoices" sends GET "/api/platform/v1/authz/subject-resources?filter[type]=x-invoices/invoice&filter[permission]=edit&filter[subject]=user:{bob.id}" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "43" in this order

  Scenario: The account of a customer service writes only below its own slug
    Given the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "x-payroll/run:1", "relation": "owner", "subject": "user:{bob.id}" } }
      ] } } }
      """
    When "invoices" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "x-invoices/invoice:44", "relation": "parent", "subject": "x-payroll/run:1" } }
      ] } } }
      """
    When "invoices" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "x-invoices/invoice:44", "relation": "owner", "subject": "user:{gina.id}" } }
      ] } } }
      """
    When "invoices" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 403
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "relationship-updates", "attributes": { "updates": [
        { "operation": "touch", "relationship": { "resource": "x-invoices/invoice:44", "relation": "tenant", "subject": "tenant:{acme.id}" } }
      ] } } }
      """
    When "invoices" sends POST "/api/platform/v1/authz/relationship-updates" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    When "invoices" sends GET "/api/platform/v1/authz/relationships?filter[resourceType]=notes/notebook" to tenant "acme"
    Then the response status is 403

  Scenario: The internal form cannot be asked about
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "customer_resource:{acme.id}/x-invoices/invoice/42", "permission": "view" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/evaluations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: The account of a customer service deletes its relationships, the platform keeps the tenant link
    When "invoices" sends DELETE "/api/platform/v1/authz/relationships?filter[resourceType]=x-invoices/invoice&filter[resourceId]=43" to tenant "acme"
    Then the response status is 204
    And SpiceDB has no relationship "customer_resource:{acme.id}/x-invoices/invoice/43#editor@user:{bob.id}"
    And SpiceDB has the relationship "customer_resource:{acme.id}/x-invoices/invoice/43#tenant@tenant:{acme.id}"
    And SpiceDB has the relationship "customer_resource:{acme.id}/x-invoices/invoice/42#parent@customer_resource:{acme.id}/x-invoices/cost_centre/7"

  Scenario: Deleting the customer service deletes its resources
    When "alice" sends GET "/api/platform/v1/organization/customer-services/{x-invoices.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And "alice" sends DELETE "/api/platform/v1/organization/customer-services/{x-invoices.id}" to tenant "acme"
    Then the response status is 204
    And SpiceDB has no relationship "customer_resource:{acme.id}/x-invoices/invoice/42#parent@customer_resource:{acme.id}/x-invoices/cost_centre/7"
    And SpiceDB has no relationship "customer_resource:{acme.id}/x-invoices/invoice/43#tenant@tenant:{acme.id}"
