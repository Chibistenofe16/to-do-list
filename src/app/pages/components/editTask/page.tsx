// components/EditTask.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useTasks } from "../context/page";
import { useToast } from "../toastContext";

export default function EditTask() {
  const router = useRouter();
  const params = useParams();
  const { tasks, updateTask } = useTasks();
  const { addToast } = useToast();

  const taskId = params.id as string;
  const task = tasks.find((t) => t.id === taskId);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: new Date(),
    startTime: "09:00",
    endTime: "17:00",
    categories: [] as string[],
    coworkers: [] as string[],
    status: "ongoing" as const,
  });

  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description,
        date: new Date(task.date),
        startTime: task.startTime,
        endTime: task.endTime,
        categories: [...task.categories],
        coworkers: [...task.coworkers],
        status: task.status,
      });
    }
  }, [task]);

  const handleUpdateTask = async () => {
    if (!formData.title.trim()) {
      addToast("Please enter a task title", "warning");
      return;
    }

    setIsUpdating(true);
    try {
      updateTask(taskId, formData);
      addToast("Task updated successfully!", "success");
      router.push("/dashboard");
    } catch (error) {
      addToast("Failed to update task", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  if (!task) {
    return <div>Task not found</div>;
  }

  return (
    <div className="edit-task-container">
      <h1>Edit Task</h1>

      <div className="form-group">
        <label>Task Title *</label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, title: e.target.value }))
          }
          placeholder="Enter task title"
        />
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          value={formData.description}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, description: e.target.value }))
          }
          placeholder="Enter task description"
          rows={4}
        />
      </div>

      <div className="form-group">
        <label>Status</label>
        <select
          value={formData.status}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, status: e.target.value as any }))
          }
        >
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <button onClick={handleUpdateTask} disabled={isUpdating}>
        {isUpdating ? "Updating..." : "Update Task"}
      </button>

      <button onClick={() => router.back()} className="secondary-btn">
        Cancel
      </button>
    </div>
  );
}
