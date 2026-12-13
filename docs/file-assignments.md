# Who explains which files (defense, Mon Dec 14)

Each member explains the files below first, in the order listed, then the one-liners, then the database part and the SQL query. Paths are inside `server/src` or `client/src` unless they start with `docs/` or `database/`.

## Summary

| Member | Role in the demo | Main area | Demo time |
| --- | --- | --- | --- |
| Aerll Kian Villalon (leader) | Opens and closes, repo check | Backbone: queue API, login, transactions, app shell | 0:15 + 0:15 |
| Niño Jake Caputol | Problem and student demo | Register, Login, Take a number, My status | 1:30 |
| Gerald Cañonera | Staff demo | Staff dashboard, call-next, History | 1:30 |
| Elle Jude Avellana | Admin CRUD demo | Counters, service types, user accounts | 1:30 |
| Alexandra Rose Sabello | Database and emerging technology | ERD, schema, reports and charts | 1:00 |

## Aerll Kian Villalon

| Part | Files |
| --- | --- |
| Explain first (in order) | `routes/queue.js` (take a number, cancel, /mine, /estimate) |
| | `utils/queue.js` (ticket code, wait estimate) |
| | `config/db.js` (`withTransaction`) |
| | `routes/auth.js` and `middleware/auth.js` (bcrypt, JWT, `requireRole`) |
| | `routes/admin.js`, the `/admin/users` half (`readUser`, `saveCounters`, delete with history check) |
| Also yours (one-liners) | `server.js`, `middleware/errors.js`, `utils/validate.js`, `utils/token.js`, `utils/staffCounters.js` |
| | `App.jsx`, `main.jsx`, `api/api.js`, `api/useLoad.js`, `context/AuthContext.jsx`, `components/ProtectedRoute.jsx`, `components/Navbar.jsx` |
| | `index.css`, `Icon`, `Loading`, `Message`, `PageHeader`, `Stat`, `Avatar`, `Brand`, `format.js`, `useModal.js`, `useTitle.js` |
| | both `package.json` files, both `.env.example` files, `vite.config.js`, `.gitignore` |
| Database part | `queue_entries` constraints `uq_daily_number`, `uq_one_active`, `uq_one_serving`, and why the number is taken inside a transaction |
| SQL query | Average service minutes per counter (`database/reports.sql`, query 3) |

## Niño Jake Caputol

| Part | Files |
| --- | --- |
| Explain first (in order) | `pages/student/Register.jsx`, `Login.jsx`, `TakeNumber.jsx`, `MyStatus.jsx` |
| | `components/StatusAlert.jsx` (your-turn and served alerts) |
| Also yours (one-liners) | `AuthIntro`, `PasswordField`, `QueueLine`, `Greeting`, `CountUp`, `useBalancedColumns.js`, `routes/options.js` |
| Database part | `users`: `UNIQUE` username, `uq_student_number`, `chk_student_details`, `password_hash` |
| SQL query | Register `INSERT` and login `SELECT` in `routes/auth.js` |

## Gerald Cañonera

| Part | Files |
| --- | --- |
| Explain first (in order) | `pages/staff/StaffDashboard.jsx` |
| | `routes/staff.js` (call-next and `PATCH /entries/:id`) |
| | `pages/admin/History.jsx` and `routes/history.js` |
| Also yours (one-liners) | `DataTable`, `StatusBadge`, `Ticket`, `ConfirmDialog`, `csv.js` |
| Database part | Call-next locks the counter row, then the next waiting row, both `FOR UPDATE` |
| SQL query | History `JOIN` with filters and `LIMIT ? OFFSET ?` |

## Elle Jude Avellana

| Part | Files |
| --- | --- |
| Explain first (in order) | `components/CrudPage.jsx` |
| | `routes/admin.js`, the `addCrud` helper with the counters and service-types routes |
| | `pages/admin/Counters.jsx`, `ServiceTypes.jsx`, `UserAccounts.jsx` |
| Also yours (one-liners) | `FormField`, `ActiveBadge`, `CounterChecks`, `AdminWelcome`, `utils.js`, `Footer`, `DocPage`, `About`, `Privacy` |
| | `README.md`, `docs/test-checklist.md` |
| Database part | Why deleting a counter in use is blocked (`fk_service_counter`, `fk_sc_counter`, default `RESTRICT`); why deleting a user removes its `staff_counters` rows (`fk_sc_user`, `CASCADE`) |
| SQL query | Services with their counter (`JOIN`) |

## Alexandra Rose Sabello

| Part | Files |
| --- | --- |
| Explain first (in order) | `docs/ERD.md` and `docs/erd.png` |
| | `database/schema.sql` |
| | `database/reports.sql` and `routes/reports.js` |
| | `pages/admin/Reports.jsx` (Chart.js) |
| Also yours (one-liners) | `docs/data-dictionary.md`, `database/seed.sql`, `database/queuewise-export.sql`, `database/migrate-staff-counters.sql`, `components/Picker.jsx`, `components/PickerDialog.jsx` |
| Database part | The whole ERD: 5 tables, composite FK `(service_type_id, counter_id)`, copied columns, generated columns |
| SQL query | Busiest hours (`GROUP BY HOUR`) and average wait with `LEFT JOIN` |

## Why this split

| Member | Reason |
| --- | --- |
| Aerll | Keeps the backbone and the transaction, which tie the other parts together |
| Gerald | `staff.js` and `history.js` hold his SQL queries |
| Elle | Generic CRUD from page to API is easy to follow step by step |
| Alexandra | Owns the database documents and the emerging-technology feature, with the lightest code load |
| Niño | About 600 lines of student screens, nothing else |

## Things to know before the questions

| Topic | Answer |
| --- | --- |
| Ticket codes | Not zero-padded: `R-1`, `R-21`, both in `utils/queue.js` and `seed.sql` |
| `served_at` | Set only when staff mark served. It stays empty when a number is skipped or cancelled |
| `GET /history` | Calls `closeOldEntries`, which marks old waiting or serving numbers as skipped, so this read can change data |
| Deleting a user | Uses a hand-written transaction (`getConnection`, `rollback`), unlike the other routes that use `withTransaction` |
| Staff history | Staff see every record of their assigned counters, including colleagues' and cancelled numbers |
| Estimate | Per counter: average of past served service times times the people ahead |
| Commits | Check GitHub history so each member's commits match the files they explain |
