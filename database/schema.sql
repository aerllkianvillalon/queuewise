-- QueueWise schema (MySQL 8). WARNING: this drops and recreates the database.
DROP DATABASE IF EXISTS queuewise;
CREATE DATABASE queuewise CHARACTER SET utf8mb4;
USE queuewise;

CREATE TABLE counters (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(50) NOT NULL UNIQUE,
  prefix    CHAR(1)     NOT NULL UNIQUE,
  is_active BOOLEAN     NOT NULL DEFAULT TRUE
);

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  full_name     VARCHAR(100) NOT NULL,
  role          ENUM('student','staff','admin') NOT NULL,
  course        VARCHAR(50) NULL, -- students only
  section       VARCHAR(20) NULL, -- students only
  student_number VARCHAR(20) NULL, -- students only, one account each
  is_active     BOOLEAN NOT NULL DEFAULT TRUE, -- FALSE = blocked
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_number (student_number),
  CONSTRAINT chk_student_details
    CHECK (role <> 'student' OR (course IS NOT NULL AND section IS NOT NULL))
);

-- Staff only: the counters a staff member can work at. No rows = all counters.
CREATE TABLE staff_counters (
  user_id    INT NOT NULL,
  counter_id INT NOT NULL,
  PRIMARY KEY (user_id, counter_id),
  CONSTRAINT fk_sc_user    FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_sc_counter FOREIGN KEY (counter_id) REFERENCES counters(id)
);

CREATE TABLE service_types (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  counter_id INT         NOT NULL,
  name       VARCHAR(80) NOT NULL,
  is_active  BOOLEAN     NOT NULL DEFAULT TRUE,
  UNIQUE KEY uq_service_name (counter_id, name),
  UNIQUE KEY uq_service_counter (id, counter_id),
  CONSTRAINT fk_service_counter FOREIGN KEY (counter_id) REFERENCES counters(id)
);

CREATE TABLE queue_entries (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  student_id      INT  NOT NULL,
  counter_id      INT  NOT NULL,
  service_type_id INT  NOT NULL,
  queue_date      DATE NOT NULL,
  queue_number    INT  NOT NULL,
  -- Copied when the number is taken, so renaming a counter does not change old records.
  ticket_code     VARCHAR(12) NOT NULL,
  counter_name    VARCHAR(50) NOT NULL,
  service_name    VARCHAR(80) NOT NULL,
  status          ENUM('waiting','serving','served','skipped','cancelled') NOT NULL DEFAULT 'waiting',
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  called_at       DATETIME NULL,
  served_at       DATETIME NULL,
  served_by       INT NULL,
  -- These two columns are filled only while an entry is active.
  -- Their UNIQUE keys allow one active number per student and one "serving" per counter.
  active_student_id  INT GENERATED ALWAYS AS (IF(status IN ('waiting','serving'), student_id, NULL)) VIRTUAL,
  serving_counter_id INT GENERATED ALWAYS AS (IF(status = 'serving', counter_id, NULL)) VIRTUAL,
  UNIQUE KEY uq_daily_number (counter_id, queue_date, queue_number),
  UNIQUE KEY uq_one_active (active_student_id),
  UNIQUE KEY uq_one_serving (serving_counter_id),
  KEY idx_history (queue_date, status),
  CONSTRAINT fk_entry_student FOREIGN KEY (student_id) REFERENCES users(id),
  CONSTRAINT fk_entry_service FOREIGN KEY (service_type_id, counter_id)
    REFERENCES service_types(id, counter_id),
  CONSTRAINT fk_entry_staff FOREIGN KEY (served_by) REFERENCES users(id),
  CONSTRAINT chk_number CHECK (queue_number > 0),
  CONSTRAINT chk_called CHECK (called_at IS NULL OR called_at >= created_at),
  CONSTRAINT chk_served CHECK (served_at IS NULL OR (called_at IS NOT NULL AND served_at >= called_at))
);
