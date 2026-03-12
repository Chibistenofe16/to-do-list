// app/progress/page.tsx
"use client";

import { useTasks } from "../../../../ContextProvider";
import {
  TrendingUp,
  Target,
  CheckCircle,
  Clock,
  AlertCircle,
  Calendar,
} from "lucide-react";
import BottomNav from "../bottomNav/page";
import "../app/styles/progress/page.css";

export default function ProgressPage() {
  const { tasks, getCompletedTasks, getOngoingTasks } = useTasks();

  const completedTasks = getCompletedTasks();
  const ongoingTasks = getOngoingTasks();
  const pendingTasks = tasks.filter((task) => task.status === "pending");

  // Calculate progress based on actual task completion
  const totalProgress =
    tasks.length > 0
      ? Math.round((completedTasks.length / tasks.length) * 100)
      : 0;

  // Calculate actual metrics from tasks
  const weeklyProgress = calculateWeeklyProgress(tasks);
  const productivityScore = calculateProductivityScore(tasks);
  const averageCompletionTime = calculateAverageCompletionTime(
    tasks,
    completedTasks,
  );
  const taskCompletionRate = calculateTaskCompletionRate(tasks);

  return (
    <div className="progress-page">
      <header className="progress-header">
        <h1>Progress & Analytics</h1>
      </header>

      {/* Overall Progress */}
      <section className="progress-section">
        <div className="progress-card">
          <div className="progress-circle">
            <div className="circle-background"></div>
            <div
              className="circle-progress"
              style={{
                background: `conic-gradient(#10b981 ${
                  totalProgress * 3.6
                }deg, #e5e7eb 0deg)`,
              }}
            ></div>
            <div className="progress-text">
              <span className="progress-percent">{totalProgress}%</span>
              <span className="progress-label">Overall</span>
            </div>
          </div>
          <div className="progress-stats">
            <div className="stat">
              <CheckCircle className="icon completed" />
              <span>{completedTasks.length} Completed</span>
            </div>
            <div className="stat">
              <Clock className="icon ongoing" />
              <span>{ongoingTasks.length} Ongoing</span>
            </div>
            <div className="stat">
              <AlertCircle className="icon pending" />
              <span>{pendingTasks.length} Pending</span>
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Progress */}
      <section className="progress-section">
        <h2>Weekly Progress</h2>
        <div className="weekly-chart">
          {weeklyProgress.map((day, index) => (
            <div key={index} className="day-bar">
              <div className="bar-container">
                <div
                  className="bar-fill"
                  style={{ height: `${day.progress}%` }}
                ></div>
              </div>
              <span className="day-label">{day.day}</span>
              <span className="day-percent">{day.progress}%</span>
            </div>
          ))}
        </div>
      </section>

      {/* Productivity Metrics */}
      <section className="progress-section">
        <h2>Productivity Metrics</h2>
        <div className="metrics-grid">
          <div className="metric-card">
            <TrendingUp className="metric-icon" />
            <div className="metric-content">
              <h3>{productivityScore}</h3>
              <p>Productivity Score</p>
            </div>
          </div>
          <div className="metric-card">
            <Target className="metric-icon" />
            <div className="metric-content">
              <h3>{taskCompletionRate}%</h3>
              <p>Completion Rate</p>
            </div>
          </div>
          <div className="metric-card">
            <CheckCircle className="metric-icon" />
            <div className="metric-content">
              <h3>{completedTasks.length}</h3>
              <p>Tasks Done</p>
            </div>
          </div>
          <div className="metric-card">
            <Calendar className="metric-icon" />
            <div className="metric-content">
              <h3>{averageCompletionTime}</h3>
              <p>Avg. Completion</p>
            </div>
          </div>
        </div>
      </section>

      {/* Task Completion Trends */}
      <section className="progress-section">
        <h2>Completion Trends</h2>
        <div className="trends-container">
          <div className="trend-item">
            <span>Daily Completion</span>
            <div className="trend-bar">
              <div
                className="trend-fill"
                style={{
                  width: `${
                    weeklyProgress[new Date().getDay()]?.progress || 0
                  }%`,
                }}
              ></div>
            </div>
            <span>{weeklyProgress[new Date().getDay()]?.progress || 0}%</span>
          </div>
          <div className="trend-item">
            <span>Weekly Average</span>
            <div className="trend-bar">
              <div
                className="trend-fill"
                style={{
                  width: `${
                    weeklyProgress.reduce((acc, day) => acc + day.progress, 0) /
                    7
                  }%`,
                }}
              ></div>
            </div>
            <span>
              {Math.round(
                weeklyProgress.reduce((acc, day) => acc + day.progress, 0) / 7,
              )}
              %
            </span>
          </div>
        </div>
      </section>

      {/* Task Insights */}
      <section className="progress-section">
        <h2>Task Insights</h2>
        <div className="insights-grid">
          <div className="insight-card">
            <h4>Most Productive Day</h4>
            <p>{getMostProductiveDay(weeklyProgress)}</p>
          </div>
          <div className="insight-card">
            <h4>Completion Streak</h4>
            <p>{calculateCompletionStreak(tasks)} days</p>
          </div>
          <div className="insight-card">
            <h4>Active Tasks</h4>
            <p>{ongoingTasks.length} in progress</p>
          </div>
          <div className="insight-card">
            <h4>Success Rate</h4>
            <p>{taskCompletionRate}%</p>
          </div>
        </div>
      </section>

      <BottomNav current="progress" />
    </div>
  );
}

// Helper functions using actual task data
function calculateWeeklyProgress(tasks: any[]) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return days.map((day, index) => {
    // Get tasks for this day of the week
    const dayTasks = tasks.filter((task) => {
      const taskDate = new Date(task.date);
      return taskDate.getDay() === index;
    });

    if (dayTasks.length === 0) {
      return { day, progress: 0 };
    }

    // Calculate completion rate for this day
    const completedTasks = dayTasks.filter(
      (task) => task.status === "completed",
    ).length;
    const progress = Math.round((completedTasks / dayTasks.length) * 100);

    return { day, progress };
  });
}

function calculateProductivityScore(tasks: any[]) {
  if (tasks.length === 0) return 0;

  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const ongoingTasks = tasks.filter((t) => t.status === "ongoing").length;

  // Weight completed tasks higher than ongoing ones
  const score =
    ((completedTasks * 1.0 + ongoingTasks * 0.5) / tasks.length) * 100;
  return Math.round(score);
}

function calculateAverageCompletionTime(tasks: any[], completedTasks: any[]) {
  if (completedTasks.length === 0) return "N/A";

  // For tasks with creation and completion dates, calculate average time
  const tasksWithTime = completedTasks.filter(
    (task) => task.createdAt && task.date,
  );

  if (tasksWithTime.length === 0) return "N/A";

  const totalTime = tasksWithTime.reduce((acc, task) => {
    const created = new Date(task.createdAt);
    const completed = new Date(task.date);
    const diffTime = Math.abs(completed.getTime() - created.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return acc + diffDays;
  }, 0);

  const averageDays = Math.round(totalTime / tasksWithTime.length);
  return averageDays === 1 ? "1 day" : `${averageDays} days`;
}

function calculateTaskCompletionRate(tasks: any[]) {
  if (tasks.length === 0) return 0;

  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  return Math.round((completedTasks / tasks.length) * 100);
}

function getMostProductiveDay(weeklyProgress: any[]) {
  if (weeklyProgress.length === 0) return "No data";

  const mostProductive = weeklyProgress.reduce((max, day) =>
    day.progress > max.progress ? day : max,
  );

  return mostProductive.progress > 0 ? mostProductive.day : "No data";
}

function calculateCompletionStreak(tasks: any[]) {
  const completedTasks = tasks
    .filter((task) => task.status === "completed")
    .map((task) => new Date(task.date).toDateString())
    .sort()
    .reverse();

  if (completedTasks.length === 0) return 0;

  let streak = 1;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // Check if there's a task completed today or yesterday to start the streak
  const hasRecentCompletion = completedTasks.some(
    (date) =>
      date === today.toDateString() || date === yesterday.toDateString(),
  );

  if (!hasRecentCompletion) return 0;

  // Calculate consecutive days with completions
  for (let i = 0; i < completedTasks.length - 1; i++) {
    const currentDate = new Date(completedTasks[i]);
    const nextDate = new Date(completedTasks[i + 1]);
    const diffTime = Math.abs(currentDate.getTime() - nextDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
