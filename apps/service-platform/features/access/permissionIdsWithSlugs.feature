Feature: Permission ids carry the product slug
  A permission id is `<slug>.<name>` (`work-log.read_records`). Before
  migration 0016 it was `<namespace>.<name>` (`work_log.read_records`):
  the migration rewrites the permissions of the roles and the direct
  assignments stored before it. The SpiceDB names (`work_log_read_records`)
  stay, so nobody loses a permission they were given under the earlier id.

  @replica
  Scenario: A role and a direct assignment stored under the earlier id still give the permission after the migration
    Given an empty database
    And the database is migrated up to "0015_client_assertion_keys"
    And the database has the tenant "acme" with the product "work-log" enabled and the members "carol, dave"
    And the role "auditor" of tenant "acme" holds the permission "work_log.read_records" and is given to "dave"
    And tenant "acme" gave the permission "work_log.read_records" to "carol" directly
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And every migration was applied once
    And the role "auditor" of tenant "acme" holds only the permission "work-log.read_records"
    And tenant "acme" gives "carol" directly only the permission "work-log.read_records"
    And "carol" holds the permission "work-log.read_records" in tenant "acme"
    And "dave" holds the permission "work-log.read_records" in tenant "acme"
