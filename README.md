# QueueWise (Campus Service Queue Manager)

Students take a queue number and see their position and estimated wait. Staff call and serve.
Admins manage counters, service types and user accounts (students and staff), and view reports.

## Members
- Aerll Kian Villalon (leader), @aerllkianvillalon
- Alexandra Rose Sabello, @Ardnaxela555
- Niño Jake Caputol, @ninyohoyyh
- Gerald Cañonera, @Jeraldoxz
- Elle Jude Avellana, @ellielylyly

## Tech stack
- Frontend: React 18 (Vite), React Router, Chart.js
- Backend: Node.js 22, Express 5, JWT login, bcrypt password hashing
- Database: MySQL 8 (mysql2). React never connects to MySQL.

## How it works
```
React (browser)  --HTTP/JSON-->  Express API  --SQL-->  MySQL
pages and components             routes, rules, login   queuewise database
```
- `client/src/pages` has one file per screen. `client/src/components` has the reusable parts that receive data through props.
- `client/src/api/api.js` is the only place that calls the server. It adds the login token to every request.
- `server/src/routes` has one file per area: `auth`, `options`, `queue` (students), `staff`, `admin`, `history`, `reports`.
- Taking a number, calling the next student and saving staff assignments run inside database transactions.

## Database
Five tables: `counters`, `users`, `staff_counters`, `service_types`, `queue_entries`.
- ERD: [docs/ERD.md](docs/ERD.md) (image: [docs/erd.png](docs/erd.png))
- Every table and column, with its keys and rules: [docs/data-dictionary.md](docs/data-dictionary.md)
- Report queries: `database/reports.sql`

## Who explains what
See [docs/file-assignments.md](docs/file-assignments.md) for the files and SQL query each member explains in the defense.

## Emerging-technology feature
Data intelligence and data visualization, with no paid service. The wait estimate is the average service time
of the counter's past served entries (SQL `AVG` with `GROUP BY`) times the people ahead. Reports show the busiest
hours and the average wait and service time per counter in Chart.js charts. Without the stored history,
students could not be told how long to wait.

## Requirements
Node.js 22 (LTS) and MySQL 8.

## Setup
1. Database (this **deletes and recreates** the `queuewise` database).
   In MySQL Workbench, open and run `database/schema.sql`, then `database/seed.sql`.
   Already have an older database? Run `database/migrate-staff-counters.sql` once instead. It adds the `staff_counters` table and keeps your data.
   Prefer one file? `database/queuewise-export.sql` holds the same tables and sample data in one script
   (it also deletes and recreates `queuewise`). `database/reports.sql` has the report queries on their own.
2. API:
   - Copy `server/.env.example` to `server/.env`. Set your MySQL password and a random `JWT_SECRET` of 32 or more characters
     (the server will not start without one). To make one:
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `cd server`, `npm install`, `npm run dev`
   - Check http://localhost:4000/api/health
3. Client, in a second terminal:
   - Copy `client/.env.example` to `client/.env`.
   - `cd client`, `npm install`, `npm run dev`
   - Open http://localhost:5173

## Accounts
Students register on the login page (full name, student number, course, section, username, password).
Each student number can have only one account. The app cannot check numbers against school records,
so staff compare the number with the school ID at the counter.
Admins can also add, edit, block and delete student and staff accounts (User accounts), and set a new
password for anyone who forgot theirs.
Deleting a student who has queue records also deletes those records, after a warning. Deleting a staff
account keeps the records, because they belong to the students. Each staff account can be assigned to one counter, several counters, or all counters (stored in the `staff_counters` table; no rows means all). A student gets an "It's your turn" alert on Take a number when their number is called, and a "was served" alert on Take a number and My status when it is done, and every notice in the app has a close button.

## More features
- Students can cancel a waiting number, see the number being served and see if their number was skipped.
  A login lasts up to 8 hours.
- Admins can block or unblock student and staff accounts (User accounts, Status).
- Staff and history views show the student's current name, course, section and student number.
- Past records keep the ticket code, counter name and service name used at that time.
- Reports can be filtered by date and by counter. History is paged by the server (10 records a page, however many exist) and can be downloaded as a CSV file with every matching record. The history shows which staff member handled each record.

## Test evidence
The full list of checks is in [docs/test-checklist.md](docs/test-checklist.md). Screenshots from our own testing are in `docs/screenshots`:

| Check | Screenshot |
| --- | --- |
| Student takes a number and sees position and estimate | ![take](docs/screenshots/01-take-number.png) |
| Student status while waiting | ![status](docs/screenshots/02-my-status.png) |
| Staff calls, serves and skips | ![staff](docs/screenshots/03-staff-dashboard.png) |
| Admin counters (create, edit, delete) | ![counters](docs/screenshots/04-admin-counters.png) |
| Admin user accounts with counters | ![accounts](docs/screenshots/05-user-accounts.png) |
| Queue history with filters and page numbers | ![history](docs/screenshots/06-history.png) |
| Reports with Chart.js | ![reports](docs/screenshots/07-reports.png) |
| Reports: average wait and service time per counter | ![reports average](docs/screenshots/07b-reports-average.png) |
| Error case: wrong password | ![login error](docs/screenshots/08-login-error.png) |
| Error case: counter in use cannot be deleted | ![delete error](docs/screenshots/09-delete-blocked.png) |
| Data in MySQL Workbench after a test | ![mysql](docs/screenshots/10-mysql-data.png) |
| Report query (average wait per counter) in MySQL Workbench | ![mysql report](docs/screenshots/10b-mysql-report-query.png) |

## If the page says "Cannot reach the server"
The API is not running or cannot start. In `server`, run `npm run dev` and read the last lines it prints.
Usual causes: MySQL is not running, `server/.env` is missing or has the wrong password, or `JWT_SECRET`
is not set. Then open http://localhost:4000/api/health. It should say `"status":"ok"`.

## Test accounts (sample data only)
Password for all: `password123`. Users: `admin`, `staff1`, `staff2`, `student1` to `student5`.
These are public, so use them only on your own computer.
`staff1` is assigned to the Registrar. `staff2` can serve all counters.

## Sample data
All names and the 14 days of past queue records in `seed.sql` are made up. Until real records
replace them, the wait estimates, charts and history are based on this sample data.

## Wait-time estimate
Average service time of the counter's served entries (SQL AVG with GROUP BY) x people ahead,
including the student being served. Entries that took over 60 minutes are left out, because that
usually means Mark served was forgotten. It is a rough estimate. With no history, the app says so.

## Notes
- Queue numbers restart daily. Unfinished entries from earlier days are marked skipped.
- Times use UTC+8.

## Known limits
- Student numbers are not checked against school records, so someone could use a made-up
  or another person's number.
- Users cannot change their own password. A forgotten password, a wrong student number or a
  blocked account is fixed by an admin in User accounts. Admin accounts are not listed there and can
  only be changed in the database.
- Logins have no try limit, so this app is meant for your own computer, not the public internet.
- A forgotten Mark served within 60 minutes can still make the estimate longer.
- Staff see the full history of the counters they are assigned to: their own records, their colleagues' records and cancelled numbers. History opens on the counter they chose on the Staff dashboard. Admins see every counter.