# QueueWise data dictionary

Database `queuewise` (MySQL 8, utf8mb4). Five tables. The ERD is in [ERD.md](ERD.md) and the table
definitions are in `database/schema.sql`.

## counters
A service window on campus (Registrar, Cashier, Library, Clinic).

| Column | Type | Key / rule | Meaning |
| --- | --- | --- | --- |
| id | INT AUTO_INCREMENT | PK | Counter id |
| name | VARCHAR(50) | NOT NULL, UNIQUE | Counter name |
| prefix | CHAR(1) | NOT NULL, UNIQUE | Letter at the start of its queue numbers (R-1) |
| is_active | BOOLEAN | NOT NULL, default TRUE | FALSE hides the counter from students |

## users
Every account: students, staff and admins.

| Column | Type | Key / rule | Meaning |
| --- | --- | --- | --- |
| id | INT AUTO_INCREMENT | PK | User id |
| username | VARCHAR(50) | NOT NULL, UNIQUE | Login name |
| password_hash | VARCHAR(100) | NOT NULL | bcrypt hash, never the password |
| full_name | VARCHAR(100) | NOT NULL | Display name |
| role | ENUM('student','staff','admin') | NOT NULL | Decides which pages and API routes the user can use |
| course | VARCHAR(50) | NULL | Students only |
| section | VARCHAR(20) | NULL | Students only |
| student_number | VARCHAR(20) | NULL, UNIQUE (`uq_student_number`) | Students only, one account per number |
| is_active | BOOLEAN | NOT NULL, default TRUE | FALSE = blocked, cannot log in |
| created_at | DATETIME | NOT NULL, default CURRENT_TIMESTAMP | When the account was made |

Constraint `chk_student_details`: a student must have a course and a section.

## staff_counters
Which counters a staff member can work at. A staff account with no rows can work at all counters.

| Column | Type | Key / rule | Meaning |
| --- | --- | --- | --- |
| user_id | INT | PK (part 1), FK -> users(id) ON DELETE CASCADE | The staff member |
| counter_id | INT | PK (part 2), FK -> counters(id) | The counter |

The primary key is the pair (user_id, counter_id), so the same assignment cannot be saved twice.
Deleting a user removes their assignments. Deleting a counter that still has staff assigned is blocked.

## service_types
What a student can ask for at a counter (Transcript request, Tuition payment...).

| Column | Type | Key / rule | Meaning |
| --- | --- | --- | --- |
| id | INT AUTO_INCREMENT | PK | Service id |
| counter_id | INT | NOT NULL, FK -> counters(id) | The counter that offers it |
| name | VARCHAR(80) | NOT NULL | Service name |
| is_active | BOOLEAN | NOT NULL, default TRUE | FALSE hides it from students |

`uq_service_name` (counter_id, name): a counter cannot have two services with the same name.
`uq_service_counter` (id, counter_id): lets `queue_entries` point at a service and its counter together.

## queue_entries
One queue number taken by one student. This is the history that the wait estimate and the charts use.

| Column | Type | Key / rule | Meaning |
| --- | --- | --- | --- |
| id | INT AUTO_INCREMENT | PK | Entry id |
| student_id | INT | NOT NULL, FK -> users(id) | The student who took the number |
| counter_id | INT | NOT NULL, part of FK (service_type_id, counter_id) | Counter of the service |
| service_type_id | INT | NOT NULL, part of FK (service_type_id, counter_id) | Service requested |
| queue_date | DATE | NOT NULL | The day the number is valid |
| queue_number | INT | NOT NULL, CHECK > 0 | Number for that counter and day |
| ticket_code | VARCHAR(12) | NOT NULL | Copy of the code shown to the student (R-21) |
| counter_name | VARCHAR(50) | NOT NULL | Copy of the counter name when the number was taken |
| service_name | VARCHAR(80) | NOT NULL | Copy of the service name when the number was taken |
| status | ENUM('waiting','serving','served','skipped','cancelled') | NOT NULL, default 'waiting' | Where the number is now |
| created_at | DATETIME | NOT NULL, default CURRENT_TIMESTAMP | When the number was taken |
| called_at | DATETIME | NULL | When staff called it |
| served_at | DATETIME | NULL | When staff marked it served. Stays empty when the number is skipped or cancelled |
| served_by | INT | NULL, FK -> users(id) | Staff member who handled it |
| active_student_id | INT | Generated (virtual), UNIQUE `uq_one_active` | The student id while the entry is waiting or serving, otherwise NULL |
| serving_counter_id | INT | Generated (virtual), UNIQUE `uq_one_serving` | The counter id while the entry is serving, otherwise NULL |

Rules the database enforces:
- `uq_daily_number` (counter_id, queue_date, queue_number): no two students get the same number at a counter on the same day.
- `uq_one_active`: a student can hold only one active number.
- `uq_one_serving`: a counter can serve only one student at a time.
- `fk_entry_service` (service_type_id, counter_id) -> service_types(id, counter_id): the counter on an entry always matches its service.
- `chk_called`: called_at is not before created_at. `chk_served`: served_at needs called_at and is not before it.
- The copied columns (ticket_code, counter_name, service_name) keep old records unchanged when a counter or service is renamed.
