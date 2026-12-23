Feature: List the permissions that can be given
  Every member sees the catalogue of tenant-wide permissions: the
  platform's own, and for every product whose manifest the registry read
  `<slug>.use` and the permissions the manifest declares (the test
  products notes, wiki and work-log).

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @smoke @operation:listPermissions:200
  Scenario: A member lists the catalogue
    When "bob" sends GET "/api/platform/v1/organization/permissions" to tenant "acme"
    Then the response status is 200
    And the response lists 21 resources
    And the response value "/data/0/id" is "notes.edit"
    And the response value "/data/0/attributes/name" is "Edit notebooks"
    And the response value "/data/0/attributes/namespace" is "notes"
    And the response value "/data/0/relationships/product/data/id" is "notes"
    And the response value "/data/3/id" is "platform.develop_modules"
    And the response value "/data/3/attributes/namespace" is "platform"
    And the response value "/data/3/relationships/product/data" is "null"
    And the response value "/data/17/id" is "wiki.use"
    And the response value "/data/18/id" is "work-log.read_records"
    And the response value "/data/18/attributes/namespace" is "work-log"
    And the response value "/data/18/relationships/product/data/id" is "work-log"
    And the response value "/data/18/attributes/isPeopleOnly" is "false"
    And the response value "/data/19/id" is "work-log.sign_off"
    And the response value "/data/19/attributes/isPeopleOnly" is "true"
    And the response matches the documented schema

  @operation:listPermissions:200
  Scenario: The catalogue is filtered by namespace and product
    When "bob" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=platform" to tenant "acme"
    Then the response lists 14 resources
    When "bob" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=notes" to tenant "acme"
    Then the response lists the resources "notes.edit,notes.manage,notes.use" in this order
    When "bob" sends GET "/api/platform/v1/organization/permissions?filter[product]=wiki,legacy" to tenant "acme"
    Then the response lists the resources "wiki.use" in this order
    When "bob" sends GET "/api/platform/v1/organization/permissions?filter[product]=mcp-gateway" to tenant "acme"
    Then the response lists 0 resources

  @operation:listPermissions:200
  Scenario: The catalogue is paged with cursors
    When "bob" sends GET "/api/platform/v1/organization/permissions?page[size]=10&fields[permissions]=name" to tenant "acme"
    Then the response lists 10 resources
    And the response has no value "/data/0/attributes/namespace"
    And I remember the response value "/links/next" as "next"
    When "bob" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "platform.manage_service_accounts,platform.manage_services,platform.manage_teams,platform.manage_users,platform.manage_webhooks,platform.view_access,platform.view_directory,wiki.use,work-log.read_records,work-log.sign_off" in this order
    And I remember the response value "/links/prev" as "prev"
    When "bob" sends GET "{prev}" to tenant "acme"
    Then the response lists 10 resources
    And the response value "/data/9/id" is "platform.manage_secrets"

  @operation:listPermissions:400
  Scenario: Only declared relationships can be included
    When "bob" sends GET "/api/platform/v1/organization/permissions?include=assignees" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "include"
    And the response matches the documented schema

  @operation:listPermissions:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/permissions" to tenant "acme"
    Then the response status is 401

  @operation:listPermissions:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/permissions" to tenant "acme"
    Then the response status is 429
