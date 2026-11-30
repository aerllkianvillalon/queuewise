# QueueWise ERD

```mermaid
erDiagram
    users ||--o{ queue_entries : "takes (student_id)"
    users |o--o{ queue_entries : "handles (served_by)"
    counters ||--o{ service_types : offers
    counters |o--o{ users : "assigned staff (counter_id)"
    service_types ||--o{ queue_entries : "requested in"

    users {
        int id PK
        varchar username UK
        varchar password_hash
        varchar full_name
        enum role
        varchar course "students only"
        varchar section "students only"
        varchar student_number UK "students only"
        int counter_id FK "staff only"
        boolean is_active
        int token_version
        datetime created_at
    }
    counters {
        int id PK
        varchar name UK
        char prefix UK
        boolean is_active
    }
    service_types {
        int id PK
        int counter_id FK
        varchar name
        boolean is_active
    }
    queue_entries {
        int id PK
        int student_id FK
        int counter_id FK
        int service_type_id FK
        date queue_date
        int queue_number
        varchar ticket_code "copy"
        varchar counter_name "copy"
        varchar service_name "copy"
        enum status "waiting, serving, served, skipped, cancelled"
        datetime created_at
        datetime called_at
        datetime served_at
        int served_by FK
        int active_student_id UK "generated"
        int serving_counter_id UK "generated"
    }
    login_attempts {
        varchar limit_key PK
        int tries
        datetime reset_at
    }
```

`(service_type_id, counter_id)` is one combined foreign key, so an entry's counter always matches its service.
`(counter_id, queue_date, queue_number)` is unique.

`ticket_code`, `counter_name` and `service_name` are copied on purpose, so renaming a counter or
service does not change old records. `login_attempts` stands alone: it only counts tries.
