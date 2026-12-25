Feature: The table of the logos in an installation of an earlier version
  Drizzle skips a migration whose time is not later than that of the newest
  one a database has, without a word. So the migration is shown on a database
  that has the ones before it, not only on an empty one.

  @replica
  Scenario: An installation of an earlier version gets every later migration
    Given an empty database
    And the database is migrated up to "0054_tour_choice"
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And every migration was applied once
