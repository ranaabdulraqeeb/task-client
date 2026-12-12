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
  const [createError, setCreateError] = useState("");

  // Delete Task state
  const [actionError, setactionError] = useState("");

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

  // Callback for  status or page changes
  const fetchTasks = useCallback(async () => {
    setTasksLoading(true);
    setTasksError("");

    try {
      const [sort, order] = sortBy.split("-");

      const params = { page, sort , order };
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


  //Calliback to fetchTasks
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1); // Reset to page 1 on filter change
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");

    try {
      setTitle("");
      await api.post("/tasks", { title });
      await fetchTasks();
    } catch (err) {
      setCreateError(err.response?.data?.message || "Failed to create task");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    setactionError("");
    try {
      await api.delete(`/tasks/${id}`)
      if (tasks.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchTasks();
      }
    } catch (err) {
      setactionError(err.response?.data?.message || "Failed to delete Task")
    }
  }

  const handleTaskStatusUpdate = async (id, newStatus) => {
    setactionError("");
    try {
      await api.patch(`/tasks/${id}`, { status: newStatus })
      await fetchTasks();
    } catch (err) {
      setactionError(err.response?.data?.message || "Failed to update status")
    }
  }


  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1); // Sort change sets to page 1
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;



  //return values
  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      <button onClick={logout}>Logout</button>

      <h2>Your Tasks</h2>
      {/* Delete Task Error */}
      {actionError && <p>{actionError}</p>}
      {/* Status Filter Dropdown */}
      <div>
        <label >Filter by status: </label>
        <select
          value={status}
          onChange={handleStatusChange}
        >
          <option value="">All</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>
      <label htmlFor="sort-by"> Sort by: </label>
      <select id="sort-by" value={sortBy} onChange={handleSortChange}>
        <option value="created_at-desc">Newest first</option>
        <option value="created_at-asc">Oldest first</option>
        <option value="due_date-asc">Due date (earliest)</option>
        <option value="title-asc">Title (A-Z)</option>
        <option value="title-desc">Title (Z-A)</option>
      </select>

      {/* Tasks List */}
      {tasksLoading ? (
        <p>Loading tasks...</p>
      ) : tasksError ? (
        <p>{tasksError}</p>
      ) : tasks.length === 0 ? (
        <p>No tasks yet</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <strong>{task.title}</strong> — {task.status} (
              {task.due_date
                ? new Date(task.due_date).toLocaleDateString()
                : "No due date"}
              )

              <select
                value={task.status}
                onChange={(e) => handleTaskStatusUpdate(task.id, e.target.value)}
              >
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>

              <button onClick={() => handleDelete(task.id)} >Delete</button>
            </li>
          ))}
        </ul>
      )}

      {/*Submit Task */}
      <form onSubmit={handleCreate}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task title"
        />
        <button type="submit">Add Task</button>
        {createError && <p>{createError}</p>}
      </form>



      {/* Pagination Controls */}
      <div>
        <button
          onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
          disabled={page <= 1 || tasksLoading}
        >
          Prev
        </button>

        <span>
          {" "}
          Page {page} of {totalPages}{" "}
        </span>

        <button
          onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={page >= totalPages || tasksLoading}
        >
          Next
        </button>
      </div>
    </div>
  );
}