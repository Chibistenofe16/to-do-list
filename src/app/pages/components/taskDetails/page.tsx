// components/TaskDetail.tsx
"use client";

import { useParams, useRouter } from "next/navigation";
import { useTasks } from "../../../../ContextProvider";
import Link from "next/link";

export default function TaskDetail() {
  const params = useParams();
  const router = useRouter();
  const { tasks, updateTaskStatus, deleteTask } = useTasks();

  const taskId = params.id as string;
  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    return (
      <div className="task-detail-container">
        <div className="task-not-found">
          <h2>Task Not Found</h2>
          <p>The task you're looking for doesn't exist.</p>
          <Link href="/dashboard">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      deleteTask(task.id);
      router.push("/dashboard");
    }
  };

  return (
    <div className="task-detail-container">
      <div className="task-detail-header">
        <button onClick={() => router.back()} className="back-btn">
          ← Back
        </button>
        <div className="header-actions">
          <Link href={`/edit-task/${task.id}`} className="edit-btn">
            Edit Task
          </Link>
          <button onClick={handleDelete} className="delete-btn">
            Delete Task
          </button>
        </div>
      </div>

      <div className="task-detail-content">
        <div className="task-main-info">
          <h1>{task.title}</h1>
          <p className="task-description">{task.description}</p>

          <div className="status-badge">
            Status: <span className={task.status}>{task.status}</span>
          </div>
        </div>

        <div className="task-details-grid">
          <div className="detail-item">
            <label>Date</label>
            <p>{new Date(task.date).toLocaleDateString()}</p>
          </div>

          <div className="detail-item">
            <label>Time</label>
            <p>
              {task.startTime} - {task.endTime}
            </p>
          </div>

          <div className="detail-item">
            <label>Time Zone</label>
            <p>{task.timeZone}</p>
          </div>

          <div className="detail-item">
            <label>Progress</label>
            <p>{task.progress}% Complete</p>
          </div>
        </div>

        <div className="task-sections">
          <div className="section">
            <h3>Categories</h3>
            <div className="tags-list">
              {task.categories.map((category) => (
                <span key={category} className="tag">
                  {category}
                </span>
              ))}
            </div>
          </div>

          <div className="section">
            <h3>Co-workers</h3>
            <div className="coworkers-list">
              {task.coworkers.map((coworker) => (
                <span key={coworker} className="coworker-tag">
                  {coworker}
                </span>
              ))}
            </div>
          </div>

          <div className="section">
            <h3>Subtasks Progress</h3>
            <div className="subtasks-info">
              <p>
                {task.completedSubtasks} of {task.totalSubtasks} subtasks
                completed
              </p>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${task.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
