// components/TaskList.tsx
"use client";

import { useState } from "react";
import { useTasks } from "../../../../ContextProvider";
import { useToast } from "../toastContext/page";
import Link from "next/link";

export default function TaskList() {
  const { tasks, updateTaskStatus, deleteTask } = useTasks();
  const { addToast } = useToast();
  const [filter, setFilter] = useState<
    "all" | "ongoing" | "completed" | "pending"
  >("all");

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    return task.status === filter;
  });

  const handleStatusChange = (
    taskId: string,
    newStatus: "ongoing" | "completed" | "pending",
  ) => {
    updateTaskStatus(taskId, newStatus);
    addToast(`Task marked as ${newStatus}`, "success");
  };

  const handleDeleteTask = (taskId: string, taskTitle: string) => {
    if (confirm(`Are you sure you want to delete "${taskTitle}"?`)) {
      deleteTask(taskId);
      addToast("Task deleted successfully", "success");
    }
  };

  return (
    <div className="task-list-container">
      <div className="task-list-header">
        <h2>All Tasks ({tasks.length})</h2>

        <div className="filter-buttons">
          <button
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={filter === "ongoing" ? "active" : ""}
            onClick={() => setFilter("ongoing")}
          >
            Ongoing
          </button>
          <button
            className={filter === "completed" ? "active" : ""}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
          <button
            className={filter === "pending" ? "active" : ""}
            onClick={() => setFilter("pending")}
          >
            Pending
          </button>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="no-tasks">
          <p>
            No tasks found. {filter !== "all" && `Try changing the filter.`}
          </p>
          <Link href="/new-task" className="create-task-link">
            Create Your First Task
          </Link>
        </div>
      ) : (
        <div className="tasks-grid">
          {filteredTasks.map((task) => (
            <div key={task.id} className={`task-card ${task.status}`}>
              <div className="task-header">
                <h3>{task.title}</h3>
                <div className="task-actions">
                  <Link href={`/edit-task/${task.id}`} className="edit-btn">
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDeleteTask(task.id, task.title)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <p className="task-description">{task.description}</p>

              <div className="task-meta">
                <span className="date">
                  {new Date(task.date).toLocaleDateString()}
                </span>
                <span className="time">
                  {task.startTime} - {task.endTime}
                </span>
              </div>

              <div className="task-tags">
                {task.categories.map((category) => (
                  <span key={category} className="category-tag">
                    {category}
                  </span>
                ))}
              </div>

              <div className="task-footer">
                <select
                  value={task.status}
                  onChange={(e) =>
                    handleStatusChange(task.id, e.target.value as any)
                  }
                  className="status-select"
                >
                  <option value="pending">Pending</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>

                <div className="progress-info">
                  <span>{task.progress}% Complete</span>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${task.progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
