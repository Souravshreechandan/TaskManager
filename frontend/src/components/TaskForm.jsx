
import { useEffect, useState } from "react";

function TaskForm({ onAdd, editingTask, onEdit, onCancelEdit, loading }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setTitle(editingTask ? editingTask.title : "");
    setError("");
  }, [editingTask]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();

    // Required validation
    if (!trimmedTitle) {
      setError("Please enter a task name");
      return;
    }

    // Minimum length validation
    if (trimmedTitle.length < 3) {
      setError("Task title must be at least 3 characters");
      return;
    }

    // Maximum length validation
    if (trimmedTitle.length > 100) {
      setError("Task title cannot exceed 100 characters");
      return;
    }

    try {
      if (editingTask) {
        await onEdit(editingTask._id, trimmedTitle);
      } else {
        await onAdd(trimmedTitle);
      }

      setTitle("");
      setError("");
    } catch {
      // Parent component displays the API error
    }
  }

  function handleCancel() {
    setTitle("");
    setError("");
    onCancelEdit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-7 flex flex-col gap-3 border-b border-slate-100 pb-7"
    >
      <input
        type="text"
        placeholder="Enter your task..."
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          setError("");
        }}
        minLength={3}
        maxLength={100}
        required
        disabled={loading}
        className="h-14 min-w-0 flex-1 rounded-xl border border-slate-300 px-4 text-base text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60 sm:w-full"
      />

      {error && (
        <p className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={loading}
          className="h-14 rounded-xl bg-blue-600 px-7 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? "Please wait..."
            : editingTask
              ? "Update Task"
              : "Add Task"}
        </button>

        {editingTask && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="h-14 rounded-xl bg-slate-100 px-7 font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;
