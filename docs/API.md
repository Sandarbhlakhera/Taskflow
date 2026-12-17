# Taskflow API Reference

REST API for Taskflow. All endpoints are under the base URL below and exchange JSON.

- **Base URL (local):** `http://localhost:5000/api`
- **Health check:** `GET /api/health` returns `{ "success": true, "data": { "status": "ok" } }`

## Contents

1. [Conventions](#conventions)
2. [Values used by the API](#values-used-by-the-api)
3. [Authentication](#authentication)
4. [Profile](#profile)
5. [Workspaces and members](#workspaces-and-members)
6. [Projects](#projects)
7. [Tasks](#tasks)
8. [Comments](#comments)
9. [Notifications](#notifications)
10. [Activity](#activity)
11. [Dashboard](#dashboard)
12. [Time tracking and timesheet](#time-tracking-and-timesheet)
13. [Bugs](#bugs)
14. [Real-time events](#real-time-events)

---

## Conventions

### Authentication

Log in or register to receive a JWT, then send it on every protected request:

```
Authorization: Bearer <token>
```

### Access levels used in the tables

| Level | Meaning |
|---|---|
| **Public** | No token needed |
| **Login** | Any valid token |
| **Member** | Active member of the workspace in the URL |
| **Admin** | Workspace role `ADMIN` |
| **Project member** | A member of the project, or a workspace admin |
| **Manager** | The project's manager, or a workspace admin |

Permissions are enforced on the server for every request. The user interface only hides buttons.

### Response format

Success:

```json
{ "success": true, "data": { }, "meta": { "page": 1, "limit": 20 } }
```

`meta` appears on paginated lists. Some endpoints return only a message: `{ "success": true, "message": "..." }`.

Error:

```json
{ "success": false, "message": "A readable explanation." }
```

### Status codes

| Code | Meaning |
|---|---|
| 200 / 201 | Success / created |
| 400 | Invalid input (the message says which field) |
| 401 | Missing, invalid or expired token, or the account is deactivated |
| 403 | Logged in, but not allowed (not a member, or the role is too low) |
| 404 | The item does not exist |
| 409 | Conflict, for example a duplicate email or a second active timer |
| 413 | Uploaded file is too large |
| 429 | Too many requests (login and password-reset limits) |
| 500 | Unexpected server error |

Every protected endpoint can return **401**. Every endpoint with a workspace, project or task id in the URL can return **403** and **404**. The tables below list only the *additional* errors for each endpoint.

### Pagination

List endpoints accept `page` (default 1) and `limit`. The response has `meta.page` and `meta.limit`. The activity list also returns `meta.total`, and the notification list returns `meta.unreadCount`.

---

## Values used by the API

| Field | Allowed values |
|---|---|
| Task status | `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED` |
| Priority (tasks and projects) and bug severity | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| Project status | `PLANNING`, `ACTIVE`, `ON_HOLD`, `COMPLETED` |
| Bug status | `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED` |
| Workspace role | `ADMIN`, `MEMBER` |
| Project role | `MANAGER`, `MEMBER` |
| Timer status (returned by the API) | `RUNNING`, `PAUSED`, `STOPPED` |

Dates are `YYYY-MM-DD`. Timestamps are ISO 8601 and include the time zone.

---

## Authentication

| Endpoint | Access | Request | Success | Extra errors |
|---|---|---|---|---|
| `POST /auth/register` | Public | Body: `name` (2-100 characters), `email`, `password` (8-72 characters), `workspaceName` (2-100 characters) | `201` `{ token, user, workspaces }` | `409` email already registered, `429` |
| `POST /auth/login` | Public | Body: `email`, `password` | `200` `{ token, user, workspaces }` | `401` wrong email or password, or deactivated account, `429` |
| `GET /auth/me` | Login | none | `200` `{ user, workspaces }` | |
| `POST /auth/logout` | Login | none | `200` message. The client then deletes its token | |
| `POST /auth/forgot-password` | Public | Body: `email` | `200` message. The answer is the same whether or not the email has an account | `429` |
| `POST /auth/reset-password` | Public | Body: `token` (from the email link), `password` (8-72 characters) | `200` message | `400` the link is invalid, expired or already used, `429` |

Registering creates the user, a new workspace and an `ADMIN` membership in one step. A reset link is valid for one hour and works once. In development the link is printed in the backend terminal when no SMTP server is configured.

**Objects returned**

```json
"user": { "id": 1, "name": "Aarav Mehta", "email": "aarav@example.com", "avatarUrl": null, "isActive": true, "createdAt": "2026-12-01T09:00:00.000Z" }
"workspaces": [ { "id": 1, "name": "Product Team", "role": "ADMIN" } ]
```

**Example: register**

```http
POST /api/auth/register
Content-Type: application/json

{ "name": "Aarav Mehta", "email": "aarav@example.com", "password": "password123", "workspaceName": "Product Team" }
```

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOi...",
    "user": { "id": 1, "name": "Aarav Mehta", "email": "aarav@example.com", "avatarUrl": null },
    "workspaces": [ { "id": 1, "name": "Product Team", "role": "ADMIN" } ]
  }
}
```

---

## Profile

| Endpoint | Access | Request | Success | Extra errors |
|---|---|---|---|---|
| `PATCH /users/me` | Login | `multipart/form-data`: `name` (2-100 characters), `avatar` (a JPG, PNG or WebP file, up to 2 MB), `removeAvatar` (`"true"` removes the picture). Send at least one | `200` the updated `user` | `413` file too large, `400` wrong file type |

It always updates the logged-in user. The id comes from the token, never from the URL. Uploaded pictures are served from `/uploads/avatars/<file>`, outside the `/api` prefix.

---

## Workspaces and members

| Endpoint | Access | Request | Success | Extra errors |
|---|---|---|---|---|
| `POST /workspaces` | Login | Body: `name` | `201` the workspace, with `role: "ADMIN"` | |
| `GET /workspaces` | Login | none | `200` `[ { id, name, role } ]`, the workspaces you belong to | |
| `GET /workspaces/:id` | Member | none | `200` the workspace with your `role` | |
| `PATCH /workspaces/:id` | Admin | Body: `name` | `200` the workspace | |
| `GET /workspaces/:id/members` | Member | none | `200` `[ { userId, name, email, avatarUrl, isActive, role, status } ]` | |
| `POST /workspaces/:id` | Admin | Body: `email`, `role` (`ADMIN` or `MEMBER`, default `MEMBER`) | `201` the new member | `404` no account with that email, `409` already a member, `400` account deactivated |
| `PATCH /workspaces/:id/members/:userId` | Admin | Body: `role` | `200` the member | `400` the workspace must keep at least one admin |
| `DELETE /workspaces/:id/members/:userId` | Admin | none | `200` message. The member's status becomes `REMOVED` and their history is kept | `400` cannot remove the last admin |

Adding a member requires that the person already has an account.

---

## Projects

| Endpoint | Access | Request | Success | Extra errors |
|---|---|---|---|---|
| `POST /workspaces/:workspaceId/projects` | Admin | Body: `name` (2-150), `managerId`, optional `description`, `startDate`, `deadline`, `priority`, `memberIds` (array) | `201` the project | `400` deadline before start date, or a user who is not in the workspace |
| `GET /workspaces/:workspaceId/projects` | Member | Query: `q`, `status`, `managerId`, `from`, `to` (deadline range), `includeArchived=true` (admins only), `page`, `limit` | `200` `[ project ]`. Admins see all projects, others only their own | |
| `GET /projects/:id` | Project member | none | `200` the project plus `members` and `myRole` | |
| `PATCH /projects/:id` | Manager | Body: any of `name`, `description`, `startDate`, `deadline`, `priority`, `status` (`null` clears dates and description) | `200` the project | `400` no fields, or deadline before start |
| `PATCH /projects/:id/archive` | Manager | none | `200` the project with `isArchived: true` | |
| `PATCH /projects/:id/unarchive` | Manager | none | `200` the project | |
| `GET /projects/:id/members` | Project member | none | `200` `[ { userId, name, email, avatarUrl, role } ]` | |
| `POST /projects/:id/members` | Manager | Body: `userId` | `201` the member | `400` not in the workspace, `409` already in the project |
| `DELETE /projects/:id/members/:userId` | Manager | none | `200` message | `400` the manager cannot be removed, `404` not in the project |
| `PUT /projects/:id/manager` | Admin | Body: `userId` | `200` the project | `400` the person is not in the workspace |

**Project object**

```json
{
  "id": 3, "workspaceId": 1, "name": "Website Redesign", "description": null,
  "startDate": "2026-12-01", "deadline": "2026-12-31", "priority": "HIGH", "status": "ACTIVE",
  "managerId": 2, "manager": "Isha Rao", "isArchived": false, "percent": 25
}
```

`percent` is the completion percentage: completed tasks divided by non-archived tasks, rounded. A project with no tasks is 0.

---

## Tasks

| Endpoint | Access | Request | Success | Extra errors |
|---|---|---|---|---|
| `POST /projects/:id/tasks` | Manager | Body: `title` (1-200), optional `description`, `url`, `assigneeId`, `priority`, `status`, `dueDate` | `201` the task | `400` the assignee is not in the project, or the link is not an `http://` or `https://` address |
| `GET /projects/:id/tasks` | Project member | Query: `q`, `status`, `priority`, `assigneeId`, `mine=true`, `dueFrom`, `dueTo`, `overdue=true`, `page`, `limit` (default 100, maximum 200) | `200` `[ task ]` | |
| `GET /tasks/:id` | Project member | none | `200` the task | |
| `PATCH /tasks/:id` | Manager | Body: any of `title`, `description`, `url`, `assigneeId` (`null` unassigns), `priority`, `dueDate` (`null` clears) | `200` the task | `400` task is archived, no fields, or invalid assignee |
| `PATCH /tasks/:id/status` | Project member | Body: `status`, optional `position` | `200` the task | `403` a plain member can only move tasks assigned to them, `400` task is archived |
| `PATCH /tasks/:id/archive` | Manager | none | `200` the task | |
| `PATCH /tasks/:id/unarchive` | Manager | none | `200` the task | |
| `GET /tasks/:id/activity` | Project member | Query: `page`, `limit` | `200` `[ { id, action, oldValue, newValue, actor, createdAt } ]` | |

**Task object**

```json
{
  "id": 12, "projectId": 3, "title": "Design homepage hero", "description": "Three layout options.",
  "url": "https://example.com/brief", "assigneeId": 4, "assignee": "Kabir Shah",
  "priority": "HIGH", "status": "IN_PROGRESS", "dueDate": "2026-12-10", "position": 0,
  "isArchived": false, "createdBy": 2, "createdAt": "2026-12-01T09:00:00.000Z", "updatedAt": "2026-12-02T10:30:00.000Z"
}
```

**Example: move a task**

```http
PATCH /api/tasks/12/status
Authorization: Bearer <token>
Content-Type: application/json

{ "status": "IN_REVIEW" }
```

The task, an activity-log entry and the notifications for the assignee and the project manager are saved in one transaction. The person who made the change is not notified about their own action.

**Example: an error**

```json
{ "success": false, "message": "You can only move tasks assigned to you." }
```

---

## Comments

| Endpoint | Access | Request | Success | Extra errors |
|---|---|---|---|---|
| `GET /tasks/:id/comments` | Project member | Query: `page`, `limit` (default 50) | `200` `[ { id, taskId, userId, author, body, createdAt, updatedAt } ]`, oldest first | |
| `POST /tasks/:id/comments` | Project member | Body: `body` (1-2000 characters) | `201` the comment | `400` the task is archived |
| `PATCH /tasks/:id/comments/:commentId` | Author only | Body: `body` | `200` the comment | `403` not your comment |
| `DELETE /tasks/:id/comments/:commentId` | Author, or Manager | none | `200` message | `403` not allowed |

Writing `@Full Name` mentions a project member. They receive a `mention` notification. Writing `@FirstName` mentions someone only if exactly one project member has that first name. The task's assignee is notified of new comments unless they were mentioned.

---

## Notifications

| Endpoint | Access | Request | Success |
|---|---|---|---|
| `GET /notifications` | Login | Query: `page`, `limit` (default 20) | `200` `[ { id, type, message, taskId, read, createdAt } ]`, newest first, with `meta.unreadCount` |
| `GET /notifications/unread-count` | Login | none | `200` `{ unreadCount }` |
| `PATCH /notifications/:id/read` | Login | none | `200` message. `404` if it is not yours |
| `PATCH /notifications/read-all` | Login | none | `200` `{ updated }` |

Notification types: `assigned`, `mention`, `comment`, `status_changed`, `due_changed`, `bug`.

---

## Activity

| Endpoint | Access | Request | Success |
|---|---|---|---|
| `GET /workspaces/:workspaceId/activity` | Member | Query: `projectId`, `taskId`, `page`, `limit` (default 20, maximum 100) | `200` `[ { id, action, oldValue, newValue, actor, taskId, taskTitle, projectId, projectName, createdAt } ]` with `meta.total` |

Admins see activity from every project. Everyone else sees only projects they belong to. Recorded actions are `created`, `assigned`, `status_changed` and `due_date_changed`.

---

## Dashboard

| Endpoint | Access | Success |
|---|---|---|
| `GET /workspaces/:workspaceId/dashboard` | Member | `200` the dashboard. Admins see all projects, others only their own |
| `GET /projects/:id/dashboard` | Project member | `200` the dashboard for one project |

```json
{
  "scope": "workspace",
  "projects": { "total": 3, "active": 2, "completed": 1 },
  "tasks": { "total": 14, "pending": 4, "inProgress": 5, "inReview": 1, "completed": 4, "overdue": 2 },
  "mine": 3,
  "progress": [ { "id": 3, "name": "Website Redesign", "percent": 25 } ],
  "workload": [ { "id": 4, "name": "Kabir Shah", "open": 5, "overdue": 1 } ]
}
```

A project counts as completed when its status is `COMPLETED` or all its tasks are completed. Overdue means the due date has passed and the task is not completed. Archived projects and tasks are never counted.

---

## Time tracking and timesheet

A user can have **one active timer** (running or paused) at a time. The server calculates every duration. Paused time is not counted.

| Endpoint | Access | Request | Success | Extra errors |
|---|---|---|---|---|
| `POST /tasks/:id/timer/start` | Project member | none | `201` the timer entry | `409` you already have an active timer, `400` the task is archived |
| `GET /timers/active` | Login | Query: `projectId` (optional) | `200` `[ entry ]`, your running and paused timers | |
| `POST /timers/:entryId/pause` | Owner | none | `200` the entry | `400` not running |
| `POST /timers/:entryId/resume` | Owner | none | `200` the entry | `400` not paused |
| `POST /timers/:entryId/stop` | Owner | none | `200` the entry | `400` already stopped |
| `GET /tasks/:id/time` | Project member | Query: `page`, `limit` | `200` `{ totalSeconds, activeCount, entries }` | |
| `PATCH /tasks/:id/time/:entryId` | Owner | Body: `note` (up to 500 characters, empty clears it) | `200` the entry | `403` not yours |
| `DELETE /tasks/:id/time/:entryId` | Owner, or Manager | none | `200` message | `403` not allowed |
| `GET /workspaces/:workspaceId/timesheet` | Member | Query: `from`, `to` (ISO timestamps, at most 62 days apart), `scope=me` or `team` | `200` `{ entries, totalSeconds, canViewTeam }` | `400` invalid range |

`scope=team` returns everyone's entries for admins, and for managers everyone's entries in the projects they manage. For anyone else it returns only their own entries.

**Time entry object**

```json
{
  "id": 7, "taskId": 12, "userId": 4, "user": "Kabir Shah", "note": "Wireframes",
  "startedAt": "2026-12-02T09:00:00.000Z", "pausedAt": null, "endedAt": null,
  "status": "RUNNING", "seconds": 754,
  "taskTitle": "Design homepage hero", "taskStatus": "IN_PROGRESS", "assignee": "Kabir Shah",
  "projectId": 3, "projectName": "Website Redesign"
}
```

`seconds` is the worked time so far, excluding pauses. Entries count toward the day they started.

---

## Bugs

| Endpoint | Access | Request | Success | Extra errors |
|---|---|---|---|---|
| `POST /projects/:id/bugs` | Project member | Body: `title` (3-200), optional `description`, `steps`, `severity`, `url` | `201` the bug | `400` invalid link |
| `GET /workspaces/:workspaceId/bugs` | Member | Query: `projectId`, `status`, `severity`, `mine=true`, `q`, `page`, `limit` (default 50) | `200` `[ bug ]`. Admins see all, others only their projects | |
| `GET /bugs/:id` | Project member | none | `200` the bug plus `canManage` and `members` | |
| `PATCH /bugs/:id` | Manager | Body: any of `status`, `severity`, `assigneeId` (`null` unassigns) | `200` the bug | `400` the assignee is not in the project, `403` not a manager |

The project manager is notified of a new bug. The assignee is notified when assigned, and the reporter when the status changes. `resolvedAt` is filled when a bug becomes `RESOLVED` or `CLOSED`, and cleared when it is reopened.

---

## Real-time events

Socket.IO runs on the same server as the API (`http://localhost:5000`). It keeps the Kanban board up to date for everyone who has a project open.

| Direction | Event | Payload | Purpose |
|---|---|---|---|
| Client to server | `join-project` | project id (number) | Joins the room for that project's board |
| Client to server | `task-updated` | `{ projectId }` | Tells other viewers that a task changed |
| Server to clients | `task-updated` | the same payload | The board reloads its tasks |

Socket connections are not authenticated yet. The events carry no private data, and every change is still checked through the REST API.