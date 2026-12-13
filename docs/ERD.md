# QueueWise ERD

Final ERD (crow's foot). The image is [erd.png](erd.png). Column details are in the [data dictionary](data-dictionary.md).

![QueueWise ERD](erd.png)

The same diagram as text, so GitHub can draw it:

```mermaid
erDiagram
    direction LR
    users ||--o{ queue_entries : "takes (student_id)"
    users |o--o{ queue_entries : "handles (served_by)"
    counters ||--o{ service_types : offers
    users ||--o{ staff_counters : "works at"
    counters ||--o{ staff_counters : "staffed by"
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
        boolean is_active
        datetime created_at
    }
    staff_counters {
        int user_id PK,FK
        int counter_id PK,FK "no rows = all counters"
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
```

`(service_type_id, counter_id)` is one combined foreign key, so an entry's counter always matches its service.
`(counter_id, queue_date, queue_number)` is unique.

`ticket_code`, `counter_name` and `service_name` are copied on purpose, so renaming a counter or
service does not change old records.
