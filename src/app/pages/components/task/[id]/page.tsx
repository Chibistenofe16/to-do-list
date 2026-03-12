// app/task/[id]/page.tsx
"use client";

import {
  ChevronLeft,
  CheckCircle,
  Clock,
  PlayCircle,
  Trash2,
  Users,
  Calendar,
  Tag,
} from "lucide-react";
import React, { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useTasks } from "../../../../../ContextProvider";
import "../app/styles/task/[id]/page.css";

export default function TaskDetails() {
  const router = useRouter();
  const params = useParams();
  const taskId = params.id as string;
  const { tasks, updateTaskStatus, updateSubtasks, deleteTask } = useTasks();

  const task = tasks.find((t) => t.id === taskId);

  const [completedSubtasks, setCompletedSubtasks] = useState(
    task?.completedSubtasks || 0,
  );

  if (!task) {
    return (
      <div className="task-details-container">
        <header className="task-details-header">
          <button className="back-btn" onClick={() => router.back()}>
            <ChevronLeft size={24} />
          </button>
          <h1>Task Not Found</h1>
        </header>
        <div className="not-found">
          <p>The task you're looking for doesn't exist.</p>
          <button
            className="back-to-dashboard"
            onClick={() => router.push("/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleBack = () => {
    router.back();
  };

  const handleStatusChange = (status: "ongoing" | "completed" | "pending") => {
    updateTaskStatus(taskId, status);
  };

  const handleSubtaskUpdate = (completed: number) => {
    if (completed < 0 || completed > task.totalSubtasks) return;

    setCompletedSubtasks(completed);
    updateSubtasks(taskId, completed, task.totalSubtasks);
  };

  const handleDeleteTask = () => {
    if (confirm("Are you sure you want to delete this task?")) {
      deleteTask(taskId);
      router.push("/dashboard");
    }
  };

  const progress =
    task.totalSubtasks > 0
      ? Math.round((completedSubtasks / task.totalSubtasks) * 100)
      : 0;

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="task-details-container">
      <header className="task-details-header">
        <button className="back-btn" onClick={handleBack}>
          <ChevronLeft size={24} />
        </button>
        <h1>Task Details</h1>
        <button className="delete-btn" onClick={handleDeleteTask}>
          <Trash2 size={20} />
        </button>
      </header>

      <div className="task-details-content">
        {/* Task Header */}
        <div className="task-header">
          <h2>{task.title}</h2>
          <span className={`status-badge ${task.status}`}>
            {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
          </span>
        </div>

        <p className="task-description">{task.description}</p>

        {/* Task Metadata */}
        <div className="task-metadata">
          <div className="metadata-item">
            <Calendar size={18} />
            <span>{formatDate(task.date)}</span>
          </div>
          <div className="metadata-item">
            <Clock size={18} />
            <span>
              {task.startTime} - {task.endTime} ({task.timeZone})
            </span>
          </div>
          <div className="metadata-item">
            <Users size={18} />
            <span>{task.coworkers.length} coworker(s)</span>
          </div>
          {task.categories.length > 0 && (
            <div className="metadata-item">
              <Tag size={18} />
              <div className="categories">
                {task.categories.map((cat, index) => (
                  <span key={index} className="category-tag">
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Progress Section */}
        <div className="progress-section">
          <h3>Progress</h3>
          <div className="progress-display">
            <div className="progress-text">
              <span>{progress}% Complete</span>
              <span>
                {completedSubtasks} of {task.totalSubtasks} subtasks done
              </span>
            </div>
            <div className="progress-bar-large">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Subtask Management */}
          <div className="subtasks-management">
            <h4>Update Progress</h4>
            <div className="subtasks-controls">
              <button
                className="subtask-btn"
                onClick={() =>
                  handleSubtaskUpdate(Math.max(0, completedSubtasks - 1))
                }
                disabled={completedSubtasks === 0}
              >
                -
              </button>
              <span className="subtasks-count">
                {completedSubtasks} / {task.totalSubtasks}
              </span>
              <button
                className="subtask-btn"
                onClick={() =>
                  handleSubtaskUpdate(
                    Math.min(task.totalSubtasks, completedSubtasks + 1),
                  )
                }
                disabled={completedSubtasks === task.totalSubtasks}
              >
                +
              </button>
            </div>
            <div className="quick-actions">
              <button
                className="quick-action-btn"
                onClick={() => handleSubtaskUpdate(0)}
              >
                Reset
              </button>
              <button
                className="quick-action-btn"
                onClick={() => handleSubtaskUpdate(task.totalSubtasks)}
              >
                Complete All
              </button>
            </div>
          </div>
        </div>

        {/* Status Management */}
        <div className="status-section">
          <h3>Task Status</h3>
          <div className="status-buttons">
            <button
              className={`status-btn ${
                task.status === "pending" ? "active" : ""
              }`}
              onClick={() => handleStatusChange("pending")}
            >
              <Clock size={18} />
              <span>Pending</span>
            </button>
            <button
              className={`status-btn ${
                task.status === "ongoing" ? "active" : ""
              }`}
              onClick={() => handleStatusChange("ongoing")}
            >
              <PlayCircle size={18} />
              <span>Ongoing</span>
            </button>
            <button
              className={`status-btn ${
                task.status === "completed" ? "active" : ""
              }`}
              onClick={() => handleStatusChange("completed")}
            >
              <CheckCircle size={18} />
              <span>Completed</span>
            </button>
          </div>
        </div>

        {/* Deadline Info */}
        <div className="deadline-info">
          <h3>Deadline</h3>
          <p
            className={`deadline-text ${
              task.deadline.includes("overdue") ? "overdue" : ""
            }`}
          >
            {task.deadline}
          </p>
        </div>
      </div>
    </div>
  );
}
