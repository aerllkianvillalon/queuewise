-- One-time upgrade for a database made before staff could have several counters.
-- It keeps your data: staff with an assigned counter keep it, the others still mean "all counters".
-- Run it once:  mysql -u root -p queuewise < database/migrate-staff-counters.sql
-- (A fresh database made from schema.sql or queuewise-export.sql does not need this.)

USE queuewise;

CREATE TABLE IF NOT EXISTS staff_counters (
  user_id    INT NOT NULL,
  counter_id INT NOT NULL,
  PRIMARY KEY (user_id, counter_id),
  CONSTRAINT fk_sc_user    FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_sc_counter FOREIGN KEY (counter_id) REFERENCES counters(id)
);

INSERT IGNORE INTO staff_counters (user_id, counter_id)
SELECT id, counter_id FROM users WHERE role = 'staff' AND counter_id IS NOT NULL;

ALTER TABLE users DROP FOREIGN KEY fk_user_counter;
ALTER TABLE users DROP COLUMN counter_id;
