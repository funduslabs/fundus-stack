Feature: Start against empty infrastructure
  At start the service migrates its schema `platform` as the owner role
  (forward only, under an advisory lock, so replicas that start together
  apply each migration once), grants the application role its rights and
  writes the base SpiceDB schema. It is ready once both are done.

  Scenario: The service migrated the empty database and wrote the SpiceDB schema
    Then the schema "platform" has the tables "outbox_message, tenancy_tenant"
    And every migration was applied once
    And the SpiceDB schema defines "tenant, user, service_account, team, product"
    And the SpiceDB schema does not define "ungated/page"

  Scenario: Replicas that start together on an empty database migrate it once
    Given an empty database
    When 3 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And every migration was applied once
    And the schema "platform" has the tables "outbox_message, tenancy_tenant"

  Scenario Outline: A configuration with the removed setting <setting> stops the start with a message
    When the service is started with the setting "<setting>" set to "x"
    Then the service did not start
    And its log says "Invalid configuration"
    And its log says "<message>"

    Examples:
      | setting                          | message                                                      |
      | platform.licensing               | platform.licensing is gone                                   |
      | platform.durations.licenseSweep  | platform.durations.licenseSweep is gone                      |
      | platform.products.0.plans        | plans are gone                                               |
      | platform.products.0.defaultPlan  | defaultPlan is gone                                          |
      | platform.tenancy                 | platform.tenancy is gone                                     |
      | platform.baseUrl                 | platform.baseUrl is gone                                     |
