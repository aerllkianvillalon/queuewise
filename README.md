# QueueWise (Campus Service Queue Manager)

Students take a queue number and see their position. Staff call and serve.
Admins manage counters, service types and staff, and view reports.
This project is still being built.

## Members
- Aerll Kian Villalon (leader), @aerllkianvillalon
- Alexandra Rose Sabello, @Ardnaxela555
- Niño Jake Caputol, @ninyohoyyh
- Gerald Cañonera, @Jeraldoxz
- Elle Jude Avellana, @ellielylyly

## Planned stack
React (Vite), Node and Express, MySQL.

## Setup
Requires Node.js 22 (LTS) and MySQL 8.
1. In MySQL Workbench run `database/schema.sql` (this **deletes and recreates** the `queuewise`
   database), then `database/seed.sql`.
2. Copy each `.env.example` to `.env` and fill in your own values.
3. Run `npm install` and `npm run dev` in `server`, then in `client`.
