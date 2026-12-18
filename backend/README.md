# PrepWise Java Web Backend

The Java 17 backend exposes the PrepWise student planner as a JSON REST API backed by MySQL. It uses
the JDK HTTP server; no Express or JavaScript backend runtime is used.

## Requirements

- Java 17 or newer.
- MySQL 8.0.16 or newer.
- PowerShell and internet access the first time the scripts download the JDBC, Gson, and JUnit jars.

## Setup

1. Copy the repository's `.env.example` to `.env`. For Aiven, set `DB_URL` to
   `jdbc:mysql://<host>:<port>/defaultdb?sslMode=REQUIRED`, and set `DB_USER` and
   `DB_PASSWORD` from the Aiven service connection details. Keep backend values server-side;
   never prefix them with `VITE_`. Local `config.properties` remains a fallback.
2. Select the target database in your MySQL client first (`defaultdb` on Aiven; create and select
   `prepwise` for a local MySQL setup). Run `sql/schema.sql` against it. If you already installed
   the earlier PrepWise schema, run `sql/migration_teacher_admin.sql` once instead.
3. To load the sample records, run `sql/seed_demo_data.sql` against that same selected database.
   It is safe to rerun,
   but creates public demo accounts with the password `study123`; use a separate staging database
   and do not leave these accounts enabled in production.
4. Before the first admin login, replace the placeholders in `sql/create_first_admin.sql` and
   execute it in Workbench. Do not save the file with your password in it. The script stores a
   salted password hash in MySQL.
5. Start the API from the `backend` folder:

   ```powershell
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\run.ps1
   ```

   The API listens on `http://localhost:8080` on the local machine. Pass a port after the script
   path to use a different port.
6. In another terminal, start the React frontend from the repository root:

   ```powershell
   npm run dev
   ```

   Vite proxies `/api` requests to `http://localhost:8080`. Vercel hosts the frontend, not this
   Java API, so deploy the backend separately with `DB_URL`, `DB_USER`, `DB_PASSWORD`, and `PORT`
   configured in that host's environment settings. Set `VITE_API_BASE_URL` in Vercel to the
   backend's HTTPS URL ending in `/api`, then redeploy the frontend. The backend host must be
   allowed to connect to your Aiven service.

7. To run the Java tests:

   ```powershell
   .\test.ps1
   ```

## Render Deployment

Create a Docker Web Service using the repository root and `Dockerfile`. Leave the Docker Command
empty to use the image's start command, which runs
`java -cp build/classes:lib/mysql-connector-j-8.4.0.jar:lib/gson-2.11.0.jar prepwise.Main`.
Set `DB_URL`, `DB_USER`, and `DB_PASSWORD` in Render's environment settings. Render supplies `PORT`;
do not commit `.env` or `config.properties`.

After the backend is deployed, set `VITE_API_BASE_URL` in the Vercel project to the backend's
HTTPS URL ending in `/api`, then redeploy the frontend.

The schema creates a demo student account: username `demo`, password `study123`. This account is for
local practice only. Students can register themselves; admins create teacher accounts from the
admin portal. Teachers sign in at `/teacher/login`, create classes, and share join codes with
students.

To populate a complete related sample dataset across the student and classroom tables, run
`sql/seed_demo_data.sql` after creating the schema. It adds a demo teacher and student (both use
`study123`), linked Biology subjects, topics, study sessions, a class enrollment, an assignment,
and its completion. The script can be run again without duplicating these sample records.

## API

All data endpoints require `Authorization: Bearer <token>`. Login and registration return the token.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Student self-registration (`username`, `email`, `fullName`, `studentGrade`, `password`) |
| POST | `/api/auth/login` | Student sign in with username or email and password |
| POST | `/api/auth/teacher/login` | Teacher-only sign in |
| POST | `/api/auth/admin/login` | Admin-only sign in |
| GET | `/api/auth/me` | Validate the current token |
| POST | `/api/auth/logout` | Invalidate the current token |
| GET/POST | `/api/admin/teachers` | List or create teacher accounts (`username`, `email`, `fullName`, `password`; admin only) |
| GET | `/api/admin/overview` | MySQL-backed student, teacher, class, subject, study, and assignment aggregates (admin only) |
| GET | `/api/admin/students` | Student profiles and persisted learning counts (admin only) |
| GET | `/api/admin/academic` | Student subjects, teacher classes, and assignments (admin only) |
| GET/POST | `/api/teacher/classes` | List or create teacher classes |
| GET | `/api/teacher/classes/{id}/students` | View linked students' study progress |
| GET/POST | `/api/teacher/classes/{id}/assignments` | List or create class assignments |
| PATCH/DELETE | `/api/teacher/classes/{id}/assignments/{assignmentId}` | Edit or delete a class assignment |
| POST | `/api/student/classes/join` | Join a class with its code |
| GET | `/api/student/classes` | List joined classes |
| GET | `/api/student/assignments` | List assignments for joined classes |
| PATCH | `/api/student/assignments/{id}/complete` | Mark an assignment complete |
| GET | `/api/subjects` | List the signed-in student's subjects and topics |
| POST | `/api/subjects` | Add a subject |
| POST | `/api/subjects/{id}/topics` | Add a topic |
| PATCH | `/api/topics/{id}` | Update topic status |
| DELETE | `/api/topics/{id}` | Delete a topic |
| GET | `/api/sessions` | List study sessions |
| POST | `/api/sessions` | Add a study session |
| PATCH | `/api/sessions/{id}/complete` | Set a session's completed state |
| DELETE | `/api/sessions/{id}` | Delete a study session |

Admin dashboard, student directory, academic records, analytics, and teacher-account management use
the Java API and MySQL. The database does not collect attendance, GPA, exam results, or a central
timetable, so those metrics are not reported by the admin portal.
