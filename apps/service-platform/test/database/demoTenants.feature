Feature: Tenants of earlier versions are no demos
  A demo is a tenant with an end date. The mark came with migration 0051:
  every tenant that existed before is no demo, and the database itself keeps
  it that way, so nothing that acts on demos ever reaches such a tenant.

  @replica
  Scenario: A tenant created before the mark existed is no demo and can never become one
    Given an empty database
    And the database is migrated up to "0050_mail_message"
    And the database has the tenant "acme" whose built-in admin role holds "platform.manage_webhooks" and is given to "carol"
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And every migration was applied once
    And tenant "acme" is no demo and has no end date
    And the database refuses to make tenant "acme" a demo with an end date
    And the database refuses to give tenant "acme" an end date
