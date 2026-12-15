
import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";

export function Dashboard() {
  const { logout } = useAuth();

  // User states
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Task list, filter & pagination states
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Create task states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  // Delete Task state
  const [actionError, setActionError] = useState("");

  // Delete confirmation 
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  // Sort-Order state
  const [sortBy, setSortBy] = useState("created_at-desc");

  // Fetch logged-in user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data.user);
      } catch (err) {
        setError(err.response?.data?.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  // Callback for status or page changes
  const fetchTasks = useCallback(async () => {
    setTasksLoading(true);
    setTasksError("");

    try {
      const [sort, order] = sortBy.split("-");

      const params = { page, sort, order };
      if (status) {
        params.status = status;
      }

      const res = await api.get("/tasks", { params });
      setTasks(res.data.tasks);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setTasksError(err.response?.data?.message || "Failed to load tasks");
    } finally {
      setTasksLoading(false);
    }
  }, [status, page, sortBy]);

  // Callback to fetchTasks
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");
    setCreating(true);

    const body = { title };
    if (description.trim()) body.description = description.trim();
    if (dueDate) body.due_date = dueDate;

    try {
      await api.post("/tasks", body);
      setTitle("");
      setDescription("");
      setDueDate("");
      await fetchTasks();
    } catch (err) {
      setCreateError(err.response?.data?.message || "Failed to create task");
    }finally{
      setCreating(false);
    }
  };

  const handleDelete = (id) => {
    setActionError("");
    setTaskToDelete(id);
  };

  const confirmDelete = async () => {
    if (taskToDelete === null) return;

    setActionError("");
    setDeleteLoading(true);

    try {
      await api.delete(`/tasks/${taskToDelete}`);

      setTaskToDelete(null);

      if (tasks.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchTasks();
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to delete Task"
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleTaskStatusUpdate = async (id, newStatus) => {
    setActionError("");

    try {
      await api.patch(`/tasks/${id}`, { status: newStatus });
      await fetchTasks();
    } catch (err) {
      setActionError(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="text-sm font-medium text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Error Screen
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <svg
              className="h-7 w-7"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="9" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 8v4m0 4h.01"
              />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Something went wrong
          </h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <button
            onClick={logout}
            className="mt-6 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-100">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-96 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />

      {/* Navigation Header */}
      <header className="relative z-10 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 12l8-4.5M12 12v9M12 12L4 7.5"
                />
              </svg>
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                TaskFlow
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                Manage your work efficiently
              </p>
            </div>
          </div>

          {/* User and Logout */}
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden text-right sm:block">
              <p className="text-xs text-slate-400">Signed in as</p>
              <p className="max-w-36 truncate text-sm font-semibold text-slate-800">
                {user.name}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:px-4"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4m-4-4l4-4m0 0l-4-4m4 4H3"
                />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

        {/* Welcome Section */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-slate-950 px-6 py-9 text-white shadow-xl shadow-indigo-950/10 sm:px-10 sm:py-11">
          <div className="absolute -right-16 -top-32 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl" />
          <div className="absolute -bottom-40 right-1/3 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-indigo-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              PERSONAL WORKSPACE
            </span>

            <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Welcome back,{" "}
              <span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
                {user.name}
              </span>
              !
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-400 sm:text-base">
              Stay organized, manage your tasks, and keep everything moving
              forward. TaskFlow is ready.
            </p>
          </div>

          <div className="absolute bottom-5 right-8 hidden opacity-10 sm:block">
            <svg
              className="h-40 w-40"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="0.7"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </section>

        {/* Global Action Error */}
        {actionError && taskToDelete === null && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-4 text-sm text-red-600">
            <svg
              className="mt-0.5 h-5 w-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="9" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 8v4m0 4h.01"
              />
            </svg>
            <p>{actionError}</p>
          </div>
        )}

        {/* Create Task Section */}
        <section className="mb-8 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 5v14m-7-7h14"
                />
              </svg>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Create a New Task
              </h2>
              <p className="text-sm text-slate-500">
                Add something you want to get done.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleCreate}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="relative min-w-0 flex-1 space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description (optional)"
                rows={2}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition-all hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 hover:shadow-xl whitespace-nowrap"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 5v14m-7-7h14"
                />
              </svg>
              Add Task
            </button>
          </form>

          {createError && (
            <p className="mt-3 text-sm font-medium text-red-600">
              {createError}
            </p>
          )}
        </section>

        {/* Tasks Section */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">

          {/* Task Header */}
          <div className="border-b border-slate-100 px-6 py-6 sm:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
                      />
                    </svg>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      Your Tasks
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      View and manage your task list.
                    </p>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="status-filter"
                    className="text-xs font-semibold text-slate-500"
                  >
                    Filter by status
                  </label>

                  <select
                    id="status-filter"
                    value={status}
                    onChange={handleStatusChange}
                    className="min-w-40 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  >
                    <option value="">All Tasks</option>
                    <option value="todo">Todo</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="sort-by"
                    className="text-xs font-semibold text-slate-500"
                  >
                    Sort tasks
                  </label>

                  <select
                    id="sort-by"
                    value={sortBy}
                    onChange={handleSortChange}
                    className="min-w-44 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  >
                    <option value="created_at-desc">Newest first</option>
                    <option value="created_at-asc">Oldest first</option>
                    <option value="due_date-asc">Due date (earliest)</option>
                    <option value="title-asc">Title (A-Z)</option>
                    <option value="title-desc">Title (Z-A)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Tasks List */}
          <div className="p-5 sm:p-8">
            {tasksLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                <p className="mt-4 text-sm font-medium text-slate-500">
                  Loading your tasks...
                </p>
              </div>
            ) : tasksError ? (
              <div className="rounded-xl border border-red-100 bg-red-50 px-5 py-8 text-center">
                <p className="text-sm font-medium text-red-600">
                  {tasksError}
                </p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
                  <svg
                    className="h-10 w-10"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
                    />
                  </svg>
                </div>

                <h3 className="text-lg font-bold text-slate-800">
                  No tasks found
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Your task list is currently empty. Add a new task to get
                  started with TaskFlow.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="group flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-indigo-200 hover:bg-slate-50/70 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    {/* Task Information */}
                    <div className="flex min-w-0 flex-1 items-start gap-4">
                      <div
                        className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${task.status === "done"
                          ? "bg-emerald-50 text-emerald-600"
                          : task.status === "in-progress"
                            ? "bg-blue-50 text-blue-600"
                            : "bg-amber-50 text-amber-600"
                          }`}
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          {task.status === "done" ? (
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 12l4 4L19 6"
                            />
                          ) : task.status === "in-progress" ? (
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          ) : (
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 5h6m-7 4h8m-8 4h8m-8 4h5M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"
                            />
                          )}
                        </svg>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-bold text-slate-800 sm:text-base">
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="mt-1 break-words text-sm text-slate-500">
                            {task.description}
                          </p>)}

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${task.status === "done"
                              ? "bg-emerald-50 text-emerald-700"
                              : task.status === "in-progress"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-amber-50 text-amber-700"
                              }`}
                          >
                            <span
                              className={`mr-1.5 h-1.5 w-1.5 rounded-full ${task.status === "done"
                                ? "bg-emerald-500"
                                : task.status === "in-progress"
                                  ? "bg-blue-500"
                                  : "bg-amber-500"
                                }`}
                            />
                            {task.status === "in-progress"
                              ? "In Progress"
                              : task.status === "done"
                                ? "Done"
                                : "Todo"}
                          </span>

                          <span className="flex items-center gap-1.5 text-xs text-slate-400">
                            <svg
                              className="h-3.5 w-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="1.8"
                            >
                              <rect
                                width="18"
                                height="18"
                                x="3"
                                y="4"
                                rx="2"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M16 2v4M8 2v4M3 10h18"
                              />
                            </svg>

                            {task.due_date
                              ? new Date(task.due_date).toLocaleDateString()
                              : "No due date"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Task Actions */}
                    <div className="flex items-center gap-2 sm:shrink-0">
                      <select
                        value={task.status}
                        onChange={(e) =>
                          handleTaskStatusUpdate(task.id, e.target.value)
                        }
                        aria-label={`Change status for ${task.title}`}
                        className="min-w-0 flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-xs font-semibold text-slate-600 outline-none transition hover:border-indigo-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 sm:flex-none"
                      >
                        <option value="todo">Todo</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>

                      <button
                        onClick={() => handleDelete(task.id)}
                        aria-label={`Delete ${task.title}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 6h18m-2 0l-1 14H6L5 6m3 0V4a1 1 0 011-1h6a1 1 0 011 1v2m-5 4v6m4-6v6"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {!tasksLoading && !tasksError && tasks.length > 0 && (
              <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row">
                <p className="text-sm text-slate-500">
                  Page{" "}
                  <span className="font-semibold text-slate-800">{page}</span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-800">
                    {totalPages}
                  </span>
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={page <= 1 || tasksLoading}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                    Previous
                  </button>

                  <button
                    onClick={() =>
                      setPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={page >= totalPages || tasksLoading}
                    className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-slate-900"
                  >
                    Next
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            )}



            {/* Delete Confirmation Modal */}
            {taskToDelete !== null && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="delete-modal-title"
                  className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
                >
                  {/* Delete Icon */}
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                    <svg
                      className="h-7 w-7"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 6h18m-2 0l-1 14H6L5 6m3 0V4a1 1 0 011-1h6a1 1 0 011 1v2m-5 4v6m4-6v6"
                      />
                    </svg>
                  </div>

                  {/* Modal Content */}
                  <h2
                    id="delete-modal-title"
                    className="text-xl font-bold text-slate-900"
                  >
                    Delete this task?
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Are you sure you want to delete{" "}
                    <span className="font-semibold text-slate-800">
                      {tasks.find((task) => task.id === taskToDelete)?.title ||
                        "this task"}
                    </span>
                    ? This action cannot be undone.
                  </p>

                  {/* Delete Error */}
                  {actionError && (
                    <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                      {actionError}
                    </p>
                  )}

                  {/* Modal Buttons */}
                  <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                    <button
                      type="button"
                      disabled={deleteLoading}
                      onClick={() => {
                        setTaskToDelete(null);
                        setActionError("");
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      disabled={deleteLoading}
                      onClick={confirmDelete}
                      className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-500/20 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deleteLoading ? (
                        <>
                          <svg
                            className="h-4 w-4 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                            />
                          </svg>
                          Deleting...
                        </>
                      ) : (
                        <>
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M3 6h18m-2 0l-1 14H6L5 6m3 0V4a1 1 0 011-1h6a1 1 0 011 1v2"
                            />
                          </svg>
                          Delete Task
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 text-center">
          <p className="text-xs text-slate-400">
            TaskFlow · Stay organized, stay productive.
          </p>
        </footer>

      </main>
    </div>
  );
}
