# Taskflow

Taskflow is a project and task management application designed to help
teams organize work in shared workspaces. It brings projects, tasks,
team collaboration, bug reporting, activity tracking, and time tracking
together in one place.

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

## Technology Stack

### Frontend
- React 19
- Vite 8
- React Router 7
- Tailwind CSS 4
- Axios
- Recharts
- dnd-kit
- Socket.IO Client

### Backend
- Node.js
- Express 5
- PostgreSQL
- pg (PostgreSQL client)
- JSON Web Tokens (JWT)
- bcrypt / bcryptjs
- Multer (file uploads)
- Nodemailer (email functionality)
- Socket.IO
- Zod
- Express Validator

### Development Tools
- Git and GitHub
- Postman
- Visual Studio Code
- Nodemon

## Repository Structure

The repository is organized as a monorepo: the frontend and backend are
maintained in separate directories within the same repository.

``` text
Taskflow/
├── README.md
│
├── docs/
│   ├── API.md                      
│   ├── DATABASE.md              
│
├── Taskflow-Backend/
│   ├── .env.example                
│   ├── package.json  
│   ├── uploads/                     
│   └── src/
│       ├── app.js                   
│       ├── server.js                
│       ├── config/
│       │   └── db.js                
│       ├── middleware/
│       │   ├── authMiddleware.js    
│       │   ├── roleMiddleware.js    
│       │   └── errorHandler.js      
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── userRoutes.js
│       │   ├── workspaceRoutes.js
│       │   ├── projectRoutes.js
│       │   ├── taskRoutes.js
│       │   ├── commentRoutes.js
│       │   ├── notificationRoutes.js
│       │   ├── dashboardRoutes.js
│       │   ├── activityRoutes.js
│       │   ├── timerRoutes.js
│       │   └── bugRoutes.js
│       ├── controllers/             
│       │   ├── authController.js
│       │   ├── userController.js
│       │   ├── workspaceController.js
│       │   ├── projectController.js
│       │   ├── taskController.js
│       │   ├── commentController.js
│       │   ├── notificationController.js
│       │   ├── dashboardController.js
│       │   ├── activityController.js
│       │   ├── timerController.js
│       │   └── bugController.js
│       ├── services/                
│       │   ├── authService.js
│       │   ├── passwordResetService.js
│       │   ├── workspaceService.js
│       │   ├── projectService.js
│       │   ├── taskService.js
│       │   ├── commentService.js
│       │   ├── notificationService.js
│       │   ├── timerService.js
│       │   └── bugService.js
│       ├── models/                  
│       │   ├── User.js
│       │   ├── Workspace.js
│       │   ├── WorkspaceMember.js
│       │   ├── Project.js
│       │   ├── ProjectMember.js
│       │   ├── Task.js
│       │   ├── Comment.js
│       │   ├── TaskActivity.js
│       │   ├── Notification.js
│       │   ├── TimeEntry.js
│       │   ├── Bug.js
│       │   ├── PasswordReset.js
│       │   └── Dashboard.js      
│       └── utils/
│           ├── ApiError.js
│           ├── ApiResponse.js
│           ├── activityLogger.js
│           ├── mailer.js
│           ├── mentions.js
│           ├── buildUpdate.js
│           └── withTransaction.js
│
└── Taskflow-Frontend/
    ├── .env.example                 
    ├── package.json
    ├── vite.config.js
    ├── eslint.config.js                  
    ├── index.html
    ├── public/
    └── src/
        ├── main.jsx                 
        ├── App.jsx                  
        ├── index.css                
        ├── constants.js             
        ├── api/
        │   ├── client.js            
        │   └── api.js               
        ├── context/
        │   ├── AuthContext.jsx      
        │   └── TimerContext.jsx     
        ├── utils/
        │   └── duration.js          
        ├── components/
        │   ├── Layout.jsx           
        │   ├── ui.jsx               
        │   ├── TaskModal.jsx        
        │   ├── ProjectSettings.jsx
        │   ├── TimerPanel.jsx
        │   └── ReportBug.jsx
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── ForgotPassword.jsx
        │   ├── ResetPassword.jsx
        │   ├── Dashboard.jsx
        │   ├── Projects.jsx
        │   ├── ArchivedProjects.jsx
        │   ├── Board.jsx            
        │   ├── Members.jsx
        │   ├── Activity.jsx
        │   ├── Bugs.jsx
        │   ├── Timesheet.jsx
        │   ├── Profile.jsx
        │   └── Notifications.jsx
        └── assets/                  
```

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

### 3. Configure the backend

Navigate to the backend directory:

```bash
cd Taskflow-Backend
```

Install dependencies:

```bash
npm install
```

Create your environment file:

```powershell
Copy-Item .env.example .env
```

Configure your database connection, JWT secret,
frontend URL, and other required environment variables.

Start the development server:

```bash
npm run dev
```

To start the server without Nodemon:

```bash
npm start
```


### 4. Configure the frontend

Navigate to the frontend directory:

```bash
cd Taskflow-Frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Check code quality:

```bash
npm run lint
```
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
    
## Running the Application

For local development, run the backend and frontend in separate
terminals:

  -----------------------------------------------------------------------
  Application             Directory               Command
  ----------------------- ----------------------- -----------------------
  Backend                 `Taskflow-Backend`      `npm run dev` 

  Frontend                `Taskflow-Frontend`     `npm run dev` 
  -----------------------------------------------------------------------

The frontend must be configured to send API requests to the backend's
local address.

## API Documentation

-   [API Documentation](docs/API.md)

For each endpoint, document:

-   HTTP method and URL
-   Whether authentication is required
-   Required path and query parameters
-   Request body
-   Successful response
-   Possible error responses

## Database Documentation

-   [DATABASE Documentation](docs/DATABASE.md)

# Screenshots

# Dashboard
![Dashboard](Taskflow-Frontend/src/assets/Dashboard.png)

# Projects
![Projects](Taskflow-Frontend/src/assets/Projects.png)

# User Management
![UserManagement](Taskflow-Frontend/src/assets/UserManagement.png)

# Bugs
![Bugs](Taskflow-Frontend/src/assets/Bugs.png)

# Time Sheet
![TimeSheet](Taskflow-Frontend/src/assets/TimeSheet.png)

## Deployment

The frontend and backend are deployed separately:

-   **Frontend:** Vercel can host the Vite frontend. Set the Vercel
    project root directory to `Taskflow-Frontend`, use the frontend
    build script, and set the output directory to `dist`.
-   **Backend:** Deploy the Express backend to a Node.js hosting
    provider and configure its environment variables.
-   **Database:** Use a reachable PostgreSQL database and configure the
    backend connection string.

## Contributing and Development

When making changes:

1.  Create or switch to the appropriate Git branch if your team uses
    branches.
2.  Make and test the change locally.
3.  Check the files changed with `git status`.
4.  Commit meaningful changes with a clear message.
5.  Push the branch to GitHub.


## License

Add the project's license here if and when you choose one. Until a
license is selected, do not assume that the repository is open source or
that others may reuse its code.
