# Taskflow Database

Taskflow uses **PostgreSQL**. The complete schema is in [`Taskflow-Backend/database/schema.sql`](../Taskflow-Backend/database/schema.sql).

## Contents

1. [Entity relationship diagram](#entity-relationship-diagram)
2. [Enumerated types](#enumerated-types)
3. [Tables](#tables)
4. [Rules the database enforces](#rules-the-database-enforces)
5. [Indexes](#indexes)
6. [Design decisions](#design-decisions)
7. [Setup](#setup)

---

## Entity relationship diagram

```mermaid
erDiagram
    users ||--o{ workspace_members : "belongs to"
    workspaces ||--o{ workspace_members : "has"
    users ||--o{ workspaces : "created"
    workspaces ||--o{ projects : "contains"
    projects ||--o{ project_members : "has"
    users ||--o{ project_members : "joins"
    projects ||--o{ tasks : "contains"
    users ||--o{ tasks : "assigned / created"
    tasks ||--o{ comments : "has"
    users ||--o{ comments : "writes"
    tasks ||--o{ activity_logs : "records"
    users ||--o{ activity_logs : "performs"
    tasks ||--o{ time_entries : "tracked by"
    users ||--o{ time_entries : "tracks"
    users ||--o{ notifications : "receives"
    tasks ||--o{ notifications : "about"
    projects ||--o{ bugs : "has"
    users ||--o{ bugs : "reports / assigned"
    users ||--o{ password_resets : "requests"
```

In words:

- A **workspace** has many **projects**. People belong to workspaces through `workspace_members`, where the workspace role is stored.
- A **project** has many **tasks** and its own team in `project_members`, where the project role (manager or member) is stored.
- A **task** has comments, activity-log entries and time entries.
- **Notifications**, **bugs** and **password resets** point back to users, and notifications can point to a task.

---

## Enumerated types

| Type | Values |
|---|---|
| `workspace_role` | `ADMIN`, `MEMBER` |
| `project_role` | `MANAGER`, `MEMBER` |
| `project_priority` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| `project_status` | `PLANNING`, `ACTIVE`, `COMPLETED`, `ON_HOLD` |
| `task_priority` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| `task_status` | `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED` |
| `bug_severity` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| `bug_status` | `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` |

Enumerated types make the database reject any value that is not on the list. Values are stored in capitals and shown to users as labels in the frontend.

---

## Tables

`PK` primary key, `FK` foreign key. Every `created_at` and `updated_at` column is a `TIMESTAMPTZ` that defaults to `now()`.

### users

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `name` | VARCHAR(100) | Required |
| `email` | VARCHAR(255) | Required. Unique, ignoring upper and lower case |
| `password_hash` | TEXT | Required. A bcrypt hash, never the password |
| `avatar_url` | TEXT | Path of the profile picture, or empty |
| `is_active` | BOOLEAN | Default `true`. Deactivated users cannot log in |
| `created_at` | TIMESTAMPTZ | |

### workspaces

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `name` | VARCHAR(100) | Required |
| `created_by` | INT | FK to `users` |
| `created_at` | TIMESTAMPTZ | |

### workspace_members

| Column | Type | Notes |
|---|---|---|
| `workspace_id` | INT | PK part, FK to `workspaces`, deleted with the workspace |
| `user_id` | INT | PK part, FK to `users` |
| `role` | `workspace_role` | Default `MEMBER` |
| `status` | VARCHAR(10) | `ACTIVE` or `REMOVED`, default `ACTIVE` |
| `joined_at` | TIMESTAMPTZ | |

### projects

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `workspace_id` | INT | FK to `workspaces`, deleted with the workspace |
| `name` | VARCHAR(150) | Required |
| `description` | TEXT | |
| `start_date`, `deadline` | DATE | |
| `priority` | `project_priority` | Default `MEDIUM` |
| `status` | `project_status` | Default `ACTIVE` |
| `is_archived` | BOOLEAN | Default `false`. Archiving hides a project and never deletes it |
| `created_at` | TIMESTAMPTZ | |

### project_members

| Column | Type | Notes |
|---|---|---|
| `project_id` | INT | PK part, FK to `projects`, deleted with the project |
| `user_id` | INT | PK part, FK to `users` |
| `role` | `project_role` | Default `MEMBER`. The project manager is the member with role `MANAGER` |

### tasks

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `project_id` | INT | FK to `projects`, deleted with the project |
| `title` | VARCHAR(200) | Required |
| `description` | TEXT | |
| `url` | TEXT | An optional link to a file or document |
| `assignee_id` | INT | FK to `users`, can be empty |
| `priority` | `task_priority` | Default `MEDIUM` |
| `status` | `task_status` | Default `TODO` |
| `due_date` | DATE | |
| `position` | NUMERIC | Order of the card inside its column, default 0 |
| `is_archived` | BOOLEAN | Default `false` |
| `created_by` | INT | FK to `users` |
| `created_at`, `updated_at` | TIMESTAMPTZ | |

### comments

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `task_id` | INT | FK to `tasks`, deleted with the task |
| `user_id` | INT | FK to `users` (the author) |
| `body` | TEXT | Required |
| `created_at`, `updated_at` | TIMESTAMPTZ | |

### activity_logs

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `task_id` | INT | FK to `tasks`, deleted with the task |
| `actor_id` | INT | FK to `users` (who did it) |
| `action` | VARCHAR(30) | `created`, `assigned`, `status_changed` or `due_date_changed` |
| `old_value`, `new_value` | TEXT | The value before and after the change |
| `created_at` | TIMESTAMPTZ | |

### notifications

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `user_id` | INT | FK to `users` (the recipient) |
| `type` | VARCHAR(30) | `assigned`, `mention`, `comment`, `status_changed`, `due_changed` or `bug` |
| `message` | TEXT | Required |
| `task_id` | INT | FK to `tasks`, can be empty |
| `is_read` | BOOLEAN | Default `false` |
| `created_at` | TIMESTAMPTZ | |

### time_entries

One row is one timer, from start to stop.

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `task_id` | INT | FK to `tasks`, deleted with the task |
| `user_id` | INT | FK to `users` (who tracked the time) |
| `started_at` | TIMESTAMPTZ | When the timer started |
| `paused_at` | TIMESTAMPTZ | Set while paused, empty otherwise |
| `paused_total` | INTERVAL | All earlier pauses added together, default 0 |
| `ended_at` | TIMESTAMPTZ | Empty until the timer is stopped |
| `note` | TEXT | |
| `created_at` | TIMESTAMPTZ | |

The duration is **not stored**. It is calculated from the timestamps as end (or pause point, or now) minus start minus total paused time. This way a duration can never disagree with its timestamps.

### bugs

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `project_id` | INT | FK to `projects`, deleted with the project |
| `title` | VARCHAR(200) | Required |
| `description`, `steps` | TEXT | What happened, and the steps to reproduce it |
| `severity` | `bug_severity` | Default `MEDIUM` |
| `status` | `bug_status` | Default `OPEN` |
| `url` | TEXT | A link to a screenshot or document |
| `reported_by` | INT | FK to `users` |
| `assignee_id` | INT | FK to `users`, can be empty |
| `resolved_at` | TIMESTAMPTZ | Set when resolved or closed, cleared if reopened |
| `created_at`, `updated_at` | TIMESTAMPTZ | |

### password_resets

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL | PK |
| `user_id` | INT | FK to `users`, deleted with the user |
| `token_hash` | TEXT | Unique. Only a **hash** of the emailed token is stored |
| `expires_at` | TIMESTAMPTZ | One hour after the request |
| `used_at` | TIMESTAMPTZ | Set when the link is used, so it works once |
| `created_at` | TIMESTAMPTZ | |

---

## Rules the database enforces

These rules hold even if the application code has a bug or two requests arrive at the same moment.

| Rule | How |
|---|---|
| Email addresses are unique regardless of case | Unique index on `lower(email)` |
| A project has **at most one manager** | Partial unique index `one_manager_per_project` on `project_members (project_id)` where `role = 'MANAGER'` |
| A user has **one active timer** at a time | Partial unique index `one_active_timer_per_user` on `time_entries (user_id)` where `ended_at IS NULL` |
| A timer cannot end before it starts | `CHECK (ended_at IS NULL OR ended_at >= started_at)` |
| A stopped timer is never paused | `CHECK (paused_at IS NULL OR ended_at IS NULL)` |
| Only valid statuses, priorities and roles can be stored | Enumerated types, plus `CHECK` on `workspace_members.status` |
| No dangling references | Foreign keys on every relationship |

---

## Indexes

| Index | Table and columns | Why |
|---|---|---|
| `users_email_lower` (unique) | `users (lower(email))` | Login and duplicate checks |
| `wm_user_idx` | `workspace_members (user_id)` | Listing a user's workspaces |
| `projects_ws_idx` | `projects (workspace_id)` | Listing a workspace's projects |
| `one_manager_per_project` (unique, partial) | `project_members (project_id) WHERE role = 'MANAGER'` | One manager per project |
| `tasks_project_status_idx` | `tasks (project_id, status)` | Kanban board |
| `tasks_assignee_idx` | `tasks (assignee_id)` | "My tasks" |
| `tasks_due_idx` | `tasks (due_date)` | Overdue tasks |
| `comments_task_idx` | `comments (task_id, created_at)` | Comments in order |
| `activity_task_idx` | `activity_logs (task_id, created_at)` | Activity history |
| `notif_user_idx` | `notifications (user_id, is_read, created_at DESC)` | Notification list and unread count |
| `password_resets_user_idx` | `password_resets (user_id)` | Replacing older reset links |
| `one_active_timer_per_user` (unique, partial) | `time_entries (user_id) WHERE ended_at IS NULL` | One active timer per user |
| `time_entries_task_idx` | `time_entries (task_id)` | Time on a task |
| `time_entries_user_started_idx` | `time_entries (user_id, started_at DESC)` | Timesheet |
| `bugs_project_status_idx` | `bugs (project_id, status)` | Bug list |
| `bugs_reporter_idx`, `bugs_assignee_idx` | `bugs (reported_by)`, `bugs (assignee_id)` | "My bugs" |

---

## Design decisions

- **Roles live on the membership tables.** One person can be an admin in one workspace and a member in another, and a manager of one project and a member of another.
- **Nothing is deleted when a person leaves.** Members are set to `REMOVED` and users to `is_active = false`, so old comments, activity and timers keep a real author.
- **Archive instead of delete.** Projects and tasks are archived, so their history stays.
- **Derived values are calculated, not stored.** The project completion percentage is completed tasks divided by non-archived tasks, and timer durations come from timestamps. Stored copies could drift out of date.
- **Sensitive data is hashed.** Passwords use bcrypt, and password-reset tokens are stored only as hashes.
- **Related changes happen in transactions.** For example, moving a task saves the task, its activity-log entry and its notifications together, or not at all.
- **Cascading deletes** remove child rows (tasks, comments, time entries) when a project or task is deleted, so no orphans remain.

---

## Setup

1. Create an empty database:

   ```bash
   psql -U postgres -c "CREATE DATABASE taskflow;"
   ```

2. Apply the schema (creates the types, tables and indexes):

   ```bash
   psql -U postgres -d taskflow -f Taskflow-Backend/database/schema.sql
   ```

3. Set `DATABASE_URL` in `Taskflow-Backend/.env`, for example `postgres://postgres:YOUR_PASSWORD@localhost:5432/taskflow`.

To start again from nothing, which **deletes all data** (development only):

```sql
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
```

Then run step 2 again. In pgAdmin you can also draw the diagram from the live database: right-click the database and choose **ERD Tool**.