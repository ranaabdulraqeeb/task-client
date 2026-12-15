# TaskFlow Client

A React frontend for the [Task API](https://github.com/ranaabdulraqeeb/task-api). Users can register, log in and manage their personal tasks from a responsive dashboard.

## Live Demo

- App: https://task-client-fawn.vercel.app
- API: https://task-api-tcju.onrender.com

> The backend runs on a free plan and goes to sleep after 15 minutes without traffic. The first request after that can take up to a minute, so the first login may be slow.

## Demo Account
- Email: demo@gmail.com
- Password: demo12345
## Screenshots
![Login page](docs/Desktop-Dashboard.png)
![Desktop Dashboard](docs/Mobile-Login.png)
![Mobile dashboard view](docs/Mobile-Dashboard.png)
![Mobile login view](docs/Mobile-Login.png)
## Features

- Register and login with JWT authentication
- Protected dashboard (redirects to `/login` when there is no token)
- Create tasks with a title, an optional description and an optional due date
- Filter tasks by status (todo / in-progress / done)
- Sort by newest, oldest, due date or title
- Pagination with Previous / Next buttons
- Update a task's status from a dropdown
- Delete a task with a custom confirmation modal
- Loading, error and empty states on every screen
- Responsive layout styled with Tailwind CSS


- React 19 + Vite
- React Router 7
- Axios (request and response interceptors)
- Tailwind CSS 4
- Deployed on Vercel

## Prerequisites

- Node.js 20.19 or newer (required by Vite)
- The [task-api](https://github.com/ranaabdulraqeeb/task-api) backend running on `http://localhost:5001`, or use the live API URL above

## Getting Started

```bash
git clone https://github.com/ranaabdulraqeeb/task-client.git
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
| `VITE_API_URL` | Base URL of the Task API (no trailing slash) | `http://localhost:5001` |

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

## Deployment

The app is deployed on Vercel, connected to the GitHub repository.

- Framework preset: Vite (build command `npm run build`, output directory `dist`)
- Environment variable `VITE_API_URL` is set to the live API URL in the Vercel project settings. Vite writes it into the code at build time, so after changing it the project must be redeployed.
- `vercel.json` rewrites every route to `index.html`, so refreshing a page such as `/login` works with React Router.
- The API must allow this site's URL through its `CLIENT_URL` environment variable (CORS).

## Known Limitations

- The JWT is stored in `localStorage`, which is simple but exposed to XSS. A production app would use an HttpOnly cookie.
- No automated tests yet.

## Roadmap

- Edit task title, description and due date
- Task statistics (`GET /tasks/stats`)
- Admin page for users with the `admin` role
- Close the delete modal with the Esc key

## Related

- Backend: [task-api](https://github.com/ranaabdulraqeeb/task-api)