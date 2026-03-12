"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useTasks } from "../../../../ContextProvider";
import { useToast } from "../toastContext/page";
import { Calendar, Clock, Users, Tag, X, Save, ArrowLeft } from "lucide-react";
import "../../../styles/editTask/page.css";

interface TaskFormData {
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  categories: string[];
  coworkers: string[];
  status: "ongoing" | "completed" | "pending";
  priority: "low" | "medium" | "high";
  progress: number;
  completedSubtasks: number;
  totalSubtasks: number;
}

export default function EditTask() {
  const router = useRouter();
  const params = useParams();
  const {
    tasks,
    updateTaskProgress,
    updateTaskStatus,
    updateSubtasks,
    deleteTask,
  } = useTasks();
  const { addToast } = useToast();

  const taskId = params.id as string;
  const task = tasks.find((t) => t.id === taskId);

  const [formData, setFormData] = useState<TaskFormData>({
    title: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
    startTime: "09:00",
    endTime: "17:00",
    categories: [],
    coworkers: [],
    status: "ongoing",
    priority: "medium",
    progress: 0,
    completedSubtasks: 0,
    totalSubtasks: 1,
  });

  const [isUpdating, setIsUpdating] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newCoworker, setNewCoworker] = useState("");

  // Load task data
  useEffect(() => {
    if (!task) return;

    const taskDate = task.date
      ? new Date(task.date).toISOString().split("T")[0]
      : "";

    setFormData({
      title: task.title || "",
      description: task.description || "",
      date: taskDate || new Date().toISOString().split("T")[0],
      startTime: task.startTime || "09:00",
      endTime: task.endTime || "17:00",
      categories: task.categories || [],
      coworkers: task.coworkers || [],
      status: task.status || "ongoing",
      priority: (task as any).priority || "medium", // Cast to any if priority doesn't exist in Task type
      progress: task.progress || 0,
      completedSubtasks: task.completedSubtasks || 0,
      totalSubtasks: task.totalSubtasks || 1,
    });

    setHasUnsavedChanges(false);
  }, [task]);

  // Track changes
  const handleChange = useCallback((field: keyof TaskFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  }, []);

  const handleAddCategory = () => {
    if (
      newCategory.trim() &&
      !formData.categories.includes(newCategory.trim())
    ) {
      handleChange("categories", [...formData.categories, newCategory.trim()]);
      setNewCategory("");
    }
  };

  const handleRemoveCategory = (cat: string) => {
    handleChange(
      "categories",
      formData.categories.filter((c) => c !== cat),
    );
  };

  const handleAddCoworker = () => {
    if (
      newCoworker.trim() &&
      !formData.coworkers.includes(newCoworker.trim())
    ) {
      handleChange("coworkers", [...formData.coworkers, newCoworker.trim()]);
      setNewCoworker("");
    }
  };

  const handleRemoveCoworker = (coworker: string) => {
    handleChange(
      "coworkers",
      formData.coworkers.filter((c) => c !== coworker),
    );
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      addToast("Task title is required", "warning");
      return;
    }

    setIsUpdating(true);

    try {
      // Update status
      if (formData.status !== task?.status) {
        updateTaskStatus(taskId, formData.status);
      }

      // Update progress
      if (formData.progress !== task?.progress) {
        updateTaskProgress(taskId, formData.progress);
      }

      // Update subtasks
      if (
        formData.completedSubtasks !== task?.completedSubtasks ||
        formData.totalSubtasks !== task?.totalSubtasks
      ) {
        updateSubtasks(
          taskId,
          formData.completedSubtasks,
          formData.totalSubtasks,
        );
      }

      // For other fields (title, description, etc.), you'll need to either:
      // 1. Add an updateTask function to your context, or
      // 2. Use a workaround like this:

      // Workaround: Update localStorage directly for other fields
      const updatedTasks = tasks.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            title: formData.title,
            description: formData.description,
            startTime: formData.startTime,
            endTime: formData.endTime,
            categories: formData.categories,
            coworkers: formData.coworkers,
            // date handling if needed
            date: formData.date ? new Date(formData.date) : t.date,
          };
        }
        return t;
      });

      localStorage.setItem("taskflow-tasks", JSON.stringify(updatedTasks));

      // Refresh the page or update state
      window.location.reload();

      addToast("Task updated successfully!", "success");
      setHasUnsavedChanges(false);
      router.push("/pages/dashboard");
    } catch (error) {
      console.error("Update failed:", error);
      addToast("Failed to update task", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    if (hasUnsavedChanges && !confirm("Discard unsaved changes?")) return;
    router.back();
  };

  if (!task) {
    return (
      <div className="edit-task-container not-found">
        <h1>Task Not Found</h1>
        <button
          onClick={() => router.push("/pages/dashboard")}
          className="back-btn"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="edit-task-container">
      <header className="edit-task-header">
        <button onClick={handleCancel} className="back-btn">
          <ArrowLeft size={20} />
        </button>
        <h1>Edit Task</h1>
        <button
          onClick={handleSave}
          disabled={isUpdating || !hasUnsavedChanges}
          className="save-btn"
        >
          <Save size={18} />
          {isUpdating ? "Saving..." : "Save"}
        </button>
      </header>

      <div className="edit-task-content">
        {/* Title */}
        <div className="form-group">
          <label>Task Title *</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => handleChange("title", e.target.value)}
            placeholder="Enter task title"
          />
        </div>

        {/* Description */}
        <div className="form-group">
          <label>Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            rows={4}
            placeholder="Describe your task..."
          />
        </div>

        {/* Date & Time */}
        <div className="form-row">
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => handleChange("date", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Start</label>
            <input
              type="time"
              value={formData.startTime}
              onChange={(e) => handleChange("startTime", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>End</label>
            <input
              type="time"
              value={formData.endTime}
              onChange={(e) => handleChange("endTime", e.target.value)}
            />
          </div>
        </div>

        {/* Status & Priority */}
        <div className="form-row">
          <div className="form-group">
            <label>Status</label>
            <select
              value={formData.status}
              onChange={(e) => handleChange("status", e.target.value as any)}
            >
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select
              value={formData.priority}
              onChange={(e) => handleChange("priority", e.target.value as any)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        {/* Progress */}
        <div className="form-group">
          <label>Progress: {formData.progress}%</label>
          <input
            type="range"
            min="0"
            max="100"
            value={formData.progress}
            onChange={(e) => handleChange("progress", Number(e.target.value))}
          />
        </div>

        {/* Categories */}
        <div className="form-group">
          <label>Categories</label>
          <div className="tags-input">
            {formData.categories.map((cat) => (
              <span key={cat} className="tag">
                {cat}
                <button type="button" onClick={() => handleRemoveCategory(cat)}>
                  <X size={14} />
                </button>
              </span>
            ))}
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddCategory()}
              placeholder="Add category..."
            />
            <button type="button" onClick={handleAddCategory}>
              Add
            </button>
          </div>
        </div>

        {/* Coworkers */}
        <div className="form-group">
          <label>Coworkers</label>
          <div className="tags-input">
            {formData.coworkers.map((person) => (
              <span key={person} className="tag">
                {person}
                <button
                  type="button"
                  onClick={() => handleRemoveCoworker(person)}
                >
                  <X size={14} />
                </button>
              </span>
            ))}
            <input
              type="text"
              value={newCoworker}
              onChange={(e) => setNewCoworker(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddCoworker()}
              placeholder="Add coworker..."
            />
            <button type="button" onClick={handleAddCoworker}>
              Add
            </button>
          </div>
        </div>

        <div className="action-buttons">
          <button onClick={handleCancel} className="cancel-btn">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isUpdating || !hasUnsavedChanges}
            className="save-changes-btn"
          >
            {isUpdating ? "Updating..." : "Update Task"}
          </button>
        </div>
      </div>
    </div>
  );
}
