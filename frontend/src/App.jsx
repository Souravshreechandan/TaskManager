
import { useEffect, useState } from "react";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import AuthForm from "./components/AuthForm";

import {
  getRequest,
  postRequest,
  putRequest,
  patchRequest,
  deleteRequest,
} from "./services/api";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Completed", value: "completed" },
];

function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [editingTask, setEditingTask] = useState(null);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [loading, setLoading] = useState(true);

  const [tasksLoading, setTasksLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  // Check logged-in user
  useEffect(() => {
    async function checkUser() {
      try {
        const data = await getRequest("/auth/me");
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkUser();
  }, []);

  // Fetch logged-in user's tasks
  async function getTasks() {
    setTasksLoading(true);
    setError("");

    try {
      const data = await getRequest("/tasks");
      setTasks(data);
    } catch (error) {
      setError(error.message);
      setTasks([]);
      throw error;
    } finally {
      setTasksLoading(false);
    }
  }

  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    getTasks().catch((error) => {
      console.error(error);
    });
  }, [user]);

  // Login
  async function login(email, password) {
    const data = await postRequest("/auth/login", {
      email,
      password,
    });

    setUser(data.user);
  }

  // Register
  async function register(name, email, password) {
    const data = await postRequest("/auth/register", {
      name,
      email,
      password,
    });

    setUser(data.user);
  }

  // Logout
  async function logout() {
    try {
      await postRequest("/auth/logout");
    } catch (error) {
      setError(error.message);
    } finally {
      setUser(null);
      setTasks([]);
      setEditingTask(null);
      setSearch("");
      setFilter("all");
    }
  }

  // Add task
  async function addTask(title) {
    setActionLoading(true);
    setError("");

    try {
      await postRequest("/tasks", { title });
      await getTasks();
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setActionLoading(false);
    }
  }

  // Edit task
  async function editTask(id, title) {
    setActionLoading(true);
    setError("");

    try {
      await putRequest(`/tasks/${id}`, { title });
      await getTasks();
      setEditingTask(null);
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setActionLoading(false);
    }
  }

  // Complete or undo task
  async function toggleTask(id) {
    setActionLoading(true);
    setError("");

    try {
      await patchRequest(`/tasks/${id}`);
      await getTasks();
    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading(false);
    }
  }

  // Delete task
  async function deleteTask(id) {
    setActionLoading(true);
    setError("");

    try {
      await deleteRequest(`/tasks/${id}`);
      await getTasks();

      if (editingTask?._id === id) {
        setEditingTask(null);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading(false);
    }
  }

  // Search, filter and sort
  const filteredTasks = tasks
    .filter((task) =>
      task.title.toLowerCase().includes(search.toLowerCase().trim())
    )
    .filter((task) => {
      if (filter === "pending") return !task.completed;
      if (filter === "completed") return task.completed;
      return true;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

  // Task counts
  function getCount(value) {
    if (value === "pending") {
      return tasks.filter((task) => !task.completed).length;
    }

    if (value === "completed") {
      return tasks.filter((task) => task.completed).length;
    }

    return tasks.length;
  }

  // Authentication loading
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-500">Checking login...</p>
      </div>
    );
  }

  // Show login/register page
  if (!user) {
    return <AuthForm onLogin={login} onRegister={register} />;
  }

  // Show Task Manager
  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10 sm:px-8">
      <main className="mx-auto max-w-5xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Task Manager
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Welcome, {user.name}
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="rounded-lg bg-red-50 px-5 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
          >
            Logout
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              className="font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Add and Edit Task */}
        <TaskForm
          onAdd={addTask}
          editingTask={editingTask}
          onEdit={editTask}
          onCancelEdit={() => setEditingTask(null)}
          loading={actionLoading}
        />

        {/* Search and Sort */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Search tasks by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full flex-1 rounded-lg border border-slate-300 px-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="h-11 rounded-lg border border-slate-300 bg-white px-4 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {/* Task Filters */}
        <div className="mb-6 flex flex-wrap gap-3">
          {FILTERS.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`rounded-lg px-5 py-2 text-sm font-medium transition ${
                filter === value
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {label} ({getCount(value)})
            </button>
          ))}
        </div>

        {/* Task Loading */}
        {tasksLoading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading tasks...
          </p>
        ) : (
          <TaskList
            tasks={filteredTasks}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onEditClick={setEditingTask}
            loading={actionLoading}
          />
        )}

      </main>
    </div>
  );
}

export default App;
