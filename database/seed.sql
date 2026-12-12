-- Sample data. Run after schema.sql. Every account's password is: password123
-- All names are made up.
USE queuewise;
SET time_zone = '+08:00';

INSERT INTO counters (id, name, prefix) VALUES
 (1, 'Registrar', 'R'), (2, 'Cashier', 'C'), (3, 'Library', 'L'), (4, 'Clinic', 'H');

INSERT INTO users (id, username, password_hash, full_name, role, course, section) VALUES
 (1, 'admin',    '$2b$10$Bk0LHOHz8T4KNTOEgqBxw.YZHko.7VS1vK9oVz/XrcSXcs0Rtf5v.', 'System Admin',  'admin', NULL, NULL),
 (2, 'staff1',   '$2b$10$Bk0LHOHz8T4KNTOEgqBxw.YZHko.7VS1vK9oVz/XrcSXcs0Rtf5v.', 'Maria Santos',  'staff', NULL, NULL),
 (3, 'staff2',   '$2b$10$Bk0LHOHz8T4KNTOEgqBxw.YZHko.7VS1vK9oVz/XrcSXcs0Rtf5v.', 'Jose Reyes',    'staff', NULL, NULL),
 (4, 'student1', '$2b$10$Bk0LHOHz8T4KNTOEgqBxw.YZHko.7VS1vK9oVz/XrcSXcs0Rtf5v.', 'Ana Cruz',      'student', 'BSIT', '3A'),
 (5, 'student2', '$2b$10$Bk0LHOHz8T4KNTOEgqBxw.YZHko.7VS1vK9oVz/XrcSXcs0Rtf5v.', 'Mark Dela Rosa','student', 'BSIT', '3A'),
 (6, 'student3', '$2b$10$Bk0LHOHz8T4KNTOEgqBxw.YZHko.7VS1vK9oVz/XrcSXcs0Rtf5v.', 'Liza Gomez',    'student', 'BSIT', '3B'),
 (7, 'student4', '$2b$10$Bk0LHOHz8T4KNTOEgqBxw.YZHko.7VS1vK9oVz/XrcSXcs0Rtf5v.', 'Paolo Ramos',   'student', 'BSIT', '2A'),
 (8, 'student5', '$2b$10$Bk0LHOHz8T4KNTOEgqBxw.YZHko.7VS1vK9oVz/XrcSXcs0Rtf5v.', 'Joy Mendoza',   'student', 'BSIT', '2B');

-- Sample student numbers, and staff1 is assigned to the Registrar (staff2 can serve all).
UPDATE users SET student_number = CONCAT('SAMPLE-000', id - 3) WHERE id BETWEEN 4 AND 8;
INSERT INTO staff_counters (user_id, counter_id) VALUES (2, 1);

INSERT INTO service_types (id, counter_id, name) VALUES
 (1, 1, 'Transcript request'), (2, 1, 'Enrollment concern'),
 (3, 2, 'Tuition payment'),    (4, 2, 'Other fees'),
 (5, 3, 'Book borrowing'),     (6, 3, 'Library clearance'),
 (7, 4, 'Medical certificate'),(8, 4, 'Consultation');

-- Past served entries: the last 14 days, 10 per counter per day.
-- Dates are relative to today, so the estimate and charts always have recent data.
INSERT INTO queue_entries
  (student_id, counter_id, service_type_id, queue_date, queue_number,
   ticket_code, counter_name, service_name,
   status, created_at, called_at, served_at, served_by)
WITH RECURSIVE
  days (d) AS (SELECT 1 UNION ALL SELECT d + 1 FROM days WHERE d < 14),
  nums (n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM nums WHERE n < 10),
  base AS (
    SELECT c.id AS counter_id, d, n,
      TIMESTAMP(CURDATE() - INTERVAL d DAY,
        MAKETIME(ELT(n, 8, 9, 9, 10, 10, 10, 11, 13, 14, 15), MOD(n * 7 + d, 50), 0)) AS created,
      2 + MOD(n * 3 + d + c.id, 12) AS wait_min,
      c.id + 2 + MOD(n + d, 5) AS service_min
    FROM counters c CROSS JOIN days CROSS JOIN nums
  )
SELECT 4 + MOD(n + d, 5), b.counter_id, s.id,
       DATE(created), n,
       CONCAT(c.prefix, '-', n), c.name, s.name,
       'served', created,
       created + INTERVAL wait_min MINUTE,
       created + INTERVAL (wait_min + service_min) MINUTE,
       IF(b.counter_id = 1, 2 + MOD(d, 2), 3)
FROM base b
JOIN counters c ON c.id = b.counter_id
JOIN service_types s ON s.id = b.counter_id * 2 - MOD(b.n, 2);
