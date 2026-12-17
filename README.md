# Taskflow

Taskflow is a project and task management application designed to help
teams organize work in shared workspaces. It brings projects, tasks,
team collaboration, bug reporting, activity tracking, and time tracking
together in one place.

> **Project status:** Update this section as features are completed and
> the application evolves.

## Features

The application includes the following functionality:

-   User registration and login
-   Workspace management and workspace membership
-   Project creation and management
-   Task creation, assignment, status, and priority management
-   Task comments and notifications
-   Activity tracking
-   Bug reporting and bug status management
-   Time tracking with start, pause, resume, and stop controls
-   Timesheet views
-   User profile management

Only list features here that are implemented and working in the version
you publish.

## Technology Stack

### Frontend

-   React
-   Vite
-   Tailwind CSS
-   React Router
-   Recharts
-   Socket.IO Client

### Backend

-   Node.js
-   Express
-   PostgreSQL
-   `pg` (PostgreSQL client)
-   JSON Web Tokens (JWT)
-   `bcryptjs`
-   Multer
-   Socket.IO

### Development Tools

-   Git and GitHub
-   Postman
-   Visual Studio Code

## Repository Structure

The repository is organized as a monorepo: the frontend and backend are
maintained in separate directories within the same repository.

``` text
Taskflow/
├── Taskflow-Frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
├── Taskflow-Backend/
│   ├── src/
│   ├── uploads/
│   ├── package.json
│   ├── .env.example
│   └── ...
├── docs/
└── README.md
```

The exact folders may change as the project develops.

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Install the following before starting:

-   [Node.js](https://nodejs.org/) (use a version supported by the
    project's dependencies)
-   npm (included with Node.js)
-   [PostgreSQL](https://www.postgresql.org/)
-   Git

### 1. Clone the repository

``` bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Taskflow
```

Replace `<YOUR_GITHUB_REPOSITORY_URL>` with the URL of your GitHub
repository.

### 2. Set up the database

1.  Start PostgreSQL.
2.  Create a database for Taskflow.
3.  Configure the backend environment variables with the database
    connection details.
4.  Apply the project's database schema or migrations, following the SQL
    files and setup instructions in the backend repository.

> The database schema and migration steps should be documented here once
> the project's current SQL setup is confirmed.

### 3. Configure the backend

Open a terminal in the backend directory:

``` bash
cd Taskflow-Backend
npm install
```

Create a `.env` file in `Taskflow-Backend` using `.env.example` as a
guide:

``` bash
# Windows PowerShell
Copy-Item .env.example .env
```

Update the values in `.env` for your local environment. At minimum,
check the database connection, JWT secret, frontend/client URL, and any
optional email settings.

Start the backend using the development or start script defined in
`Taskflow-Backend/package.json`:

``` bash
npm run dev
```

If the package does not define a `dev` script, use the appropriate
script listed under `scripts` in `package.json`.

### 4. Configure the frontend

Open a second terminal in the frontend directory:

``` bash
cd Taskflow-Frontend
npm install
```

Create the frontend environment file if the application requires one.
Use the variable names expected by the frontend source code and its
deployment configuration. Do not assume that a variable name from
another project will work here.

Start the frontend using the script defined in
`Taskflow-Frontend/package.json`:

``` bash
npm run dev
```

Vite commonly serves the local frontend at `http://localhost:5173`,
unless the project configuration specifies another port.

## Environment Variables

Environment variables keep machine-specific configuration and secrets
outside the source code.

-   Use `Taskflow-Backend/.env.example` as the reference for backend
    variable names.
-   Create a local `Taskflow-Backend/.env` and fill in your own values.
-   Check the frontend source code and deployment settings for any
    required `VITE_` variables.
-   Never commit `.env` files, database passwords, JWT secrets, SMTP
    credentials, or other private values to GitHub.

Do not put real credentials in this README. Document variable names and
safe example values only.

## Running the Application

For local development, run the backend and frontend in separate
terminals:

  -----------------------------------------------------------------------
  Application             Directory               Command
  ----------------------- ----------------------- -----------------------
  Backend                 `Taskflow-Backend`      `npm run dev` (if
                                                  defined in
                                                  `package.json`)

  Frontend                `Taskflow-Frontend`     `npm run dev` (if
                                                  defined in
                                                  `package.json`)
  -----------------------------------------------------------------------

The frontend must be configured to send API requests to the backend's
local address.

## API Documentation

Backend API routes are implemented in the backend source code. A
separate API reference can be added at:

-   `docs/API.md`

For each endpoint, document:

-   HTTP method and URL
-   Whether authentication is required
-   Required path and query parameters
-   Request body
-   Successful response
-   Possible error responses

Do not document an endpoint until you have checked its actual route and
controller implementation.

## Database Documentation

Database details can be documented in:

-   `docs/DATABASE.md`

Include the tables, important columns, relationships, constraints, and
any setup or migration instructions. Keep this documentation in sync
with the actual PostgreSQL schema.

## Screenshots

Add screenshots of the running application to `docs/screenshots/`, then
link them here. For example:

``` markdown
![Taskflow dashboard](docs/screenshots/dashboard.png)
```

Suggested screenshots:

-   Dashboard
-   Projects
-   Task board
-   Bug management
-   Timesheet

## Deployment

The frontend and backend are deployed separately:

-   **Frontend:** Vercel can host the Vite frontend. Set the Vercel
    project root directory to `Taskflow-Frontend`, use the frontend
    build script, and set the output directory to `dist`.
-   **Backend:** Deploy the Express backend to a Node.js hosting
    provider and configure its environment variables.
-   **Database:** Use a reachable PostgreSQL database and configure the
    backend connection string.

Update this section with the actual deployed URLs and provider-specific
instructions after deployment is complete. Never commit production
secrets.

## Contributing and Development

When making changes:

1.  Create or switch to the appropriate Git branch if your team uses
    branches.
2.  Make and test the change locally.
3.  Check the files changed with `git status`.
4.  Commit meaningful changes with a clear message.
5.  Push the branch to GitHub.

Keep this README and the files in `docs/` updated when project setup,
features, APIs, or database structure changes.

## License

Add the project's license here if and when you choose one. Until a
license is selected, do not assume that the repository is open source or
that others may reuse its code.
