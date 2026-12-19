Feature: Permissions only people may hold
  A product's manifest marks a permission that no service account may hold
  with `isPeopleOnly` (the test product work-log, `work-log.sign_off`).
  Its relations in SpiceDB accept only users: a role grants it through
  `user:*` alone, and it is given directly only to users. A role that
  contains it gives it to the users among its assignees and not to a
  service account in the same role; a service account that is an owner or a
  member of a team does not hold it either. The check is the same as for
  every other permission.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot"
    And the product "work-log" is enabled for the organization "acme"
    And "alice" created the role "signers" with the permissions "work-log.sign_off, work-log.read_records" in "acme"
    And "alice" gave the role "signers" to "bob" in "acme"
    And "alice" gave the role "signers" to the service account "robot" in "acme"

  Scenario: A role with a people-only permission grants it to a user and not to a service account in the same role
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "work-log.sign_off", "subject": "user:{bob.id}" },
        { "resource": "tenant:{acme.id}", "permission": "work-log.sign_off", "subject": "service_account:{robot.id}" },
        { "resource": "tenant:{acme.id}", "permission": "work-log.read_records", "subject": "service_account:{robot.id}" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":true},{\"isAllowed\":false},{\"isAllowed\":true}]"
    And the organization "acme" lists the relationship "role:{signers.id}#work_log_sign_off@user:*"
    And the organization "acme" lists no relationship "role:{signers.id}#work_log_sign_off@service_account:*"
    And the organization "acme" lists the relationship "role:{signers.id}#work_log_read_records@service_account:*"

  Scenario: A service account that is an owner or a team member does not hold a people-only permission
    Given "alice" gave the role "owner" to the service account "robot" in "acme"
    And "alice" created the team "nightshift" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "service-accounts", "id": "{robot.id}" } ] }
      """
    And "alice" sends POST "/api/platform/v1/organization/teams/{nightshift.id}/relationships/members" to tenant "acme"
    And "alice" gave the role "signers" to the team "nightshift" in "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [
        { "resource": "tenant:{acme.id}", "permission": "work-log.sign_off", "subject": "service_account:{robot.id}" },
        { "resource": "tenant:{acme.id}", "permission": "work-log.use", "subject": "service_account:{robot.id}" },
        { "resource": "tenant:{acme.id}", "permission": "work-log.sign_off", "subject": "user:{alice.id}" }
      ] } } }
      """
    When "alice" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results" is "[{\"isAllowed\":false},{\"isAllowed\":true},{\"isAllowed\":true}]"

  Scenario: A people-only permission is given directly to a user, not to a service account or a team
    Given "alice" created the team "nightshift" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "work-log.sign_off" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 422
    And the response is the error "people_only_permission"
    And the error source pointer is "/data/0"
    And the response value "/errors/0/detail" is "Only people may hold work-log.sign_off: give it to a user, or to a team through a role."
    And the response matches the documented schema
    And the organization "acme" lists no relationship "tenant:{acme.id}#assigned_work_log_sign_off@service_account:{robot.id}"
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "work-log.sign_off" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{nightshift.id}/relationships/permissions" to tenant "acme"
    Then the response status is 422
    And the response is the error "people_only_permission"
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "work-log.sign_off" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists the relationship "tenant:{acme.id}#assigned_work_log_sign_off@user:{bob.id}"
