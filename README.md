# TaskFlow Client

A React frontend for the [Task API](https://github.com/ranaabdulraqeeb/task-client.git). Users can register, log in and manage their personal tasks from a responsive dashboard.

## Features

- Register and login with JWT authentication
- Protected dashboard (redirects to `/login` when there is no token)
- Create tasks with a title, an optional description and an optional due date
- Filter tasks by status (todo / in-progress / done)
- Sort by newest, oldest, due date or title
- Pagination with Previous / Next buttons
- Update a task's status from a dropdown
- Delete a task with a confirmation prompt
- Loading, error and empty states on every screen
- Responsive layout styled with Tailwind CSS

## Tech Stack

- React 19 + Vite
- React Router 7
- Axios (request and response interceptors)
- Tailwind CSS

## Prerequisites

- Node.js 18 or newer
- The [task-api](https://github.com/<your-username>/task-api) backend running on `http://localhost:5001`

## Getting Started

```bash
git clone https://github.com/<your-username>/task-client.git
cd task-client
npm install
cp .env.example .env
npm run dev
```

On Windows (Command Prompt), use `copy .env.example .env` instead of `cp`.

Open http://localhost:5173

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the Task API | `http://localhost:5001` |

Vite only exposes variables that start with `VITE_`. Restart the dev server after changing `.env`.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Project Structure

```
src/
├── api/          # axios instance and interceptors
├── components/   # ProtectedRoute
├── context/      # AuthContext (token, login, logout)
├── hooks/        # useAuth
├── pages/        # Login, Register, Dashboard
├── App.jsx       # routes
└── main.jsx      # entry point
```

## How It Works

### Authentication

1. `POST /auth/login` returns a JWT. It is saved in `localStorage` and in `AuthContext`.
2. A request interceptor adds `Authorization: Bearer <token>` to every request.
3. A response interceptor removes the token and redirects to `/login` on a `401`.
4. `ProtectedRoute` blocks the dashboard when there is no token.

### Tasks

The dashboard talks to these API endpoints:

| Action | Request |
|---|---|
| Current user | `GET /auth/me` |
| List tasks | `GET /tasks?page=&status=&sort=&order=` |
| Create task | `POST /tasks` |
| Update status | `PATCH /tasks/:id` |
| Delete task | `DELETE /tasks/:id` |

Changing the filter or the sort order resets the list to page 1. Deleting the last task on a page moves the user to the previous page.

## Screenshots

Add screenshots to a `docs/` folder and link them here:

```md
![Login](docs/login.png)
![Dashboard](docs/dashboard.png)
```

## Roadmap

- Custom delete confirmation modal
- Edit task title, description and due date
- Task statistics (`GET /tasks/stats`)

## Related

- Backend: [task-api](https://github.com/<your-username>/task-api)