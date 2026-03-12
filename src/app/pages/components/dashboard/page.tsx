"use client";

import {
  Calendar,
  MapPin,
  CheckCircle2,
  Clock,
  Plus,
  BarChart3,
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTasks } from "../../../../ContextProvider";
import "../app/styles/dashboard/page.css";
import { useSettings } from "../settingsContext/page";
import Link from "next/link";
import { useUserData } from "../../../hooks/useUserData";

export default function Dashboard() {
  const router = useRouter();
  const { getOngoingTasks, tasks } = useTasks();
  const ongoingTasks = getOngoingTasks();
  const { userData, getFirstName } = useUserData();
  const { settings } = useSettings();

  // State for dashboard preferences
  const [dashboardPreferences, setDashboardPreferences] = useState<{
    sortBy: "deadline" | "progress" | "title";
    viewMode: "list" | "grid";
    showCompleted: boolean;
    lastVisitedSection: string;
  }>(() => {
    if (typeof window === "undefined") {
      return {
        sortBy: "deadline",
        viewMode: "list",
        showCompleted: false,
        lastVisitedSection: "ongoing",
      };
    }
    const saved = localStorage.getItem("dashboard_preferences");
    return saved
      ? JSON.parse(saved)
      : {
          sortBy: "deadline",
          viewMode: "list",
          showCompleted: false,
          lastVisitedSection: "ongoing",
        };
  });

  // Save preferences to localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "dashboard_preferences",
        JSON.stringify(dashboardPreferences),
      );
    }
  }, [dashboardPreferences]);

  // Track last visit time
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("dashboard_last_visit", new Date().toISOString());
    }
  }, []);

  // Sort tasks based on preference
  const getSortedTasks = (taskList: typeof ongoingTasks) => {
    const sorted = [...taskList];
    switch (dashboardPreferences.sortBy) {
      case "deadline":
        // Sort by deadline urgency (assuming deadline string contains "Today", "X days", etc.)
        sorted.sort((a, b) => {
          const getDeadlineValue = (deadline: string) => {
            if (deadline.includes("Today")) return 0;
            if (deadline.includes("1 day")) return 1;
            const daysMatch = deadline.match(/(\d+)/);
            return daysMatch ? parseInt(daysMatch[0]) : 100;
          };
          return getDeadlineValue(a.deadline) - getDeadlineValue(b.deadline);
        });
        break;
      case "progress":
        sorted.sort((a, b) => b.progress - a.progress);
        break;
      case "title":
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }
    return sorted;
  };

  const sortedOngoingTasks = getSortedTasks(ongoingTasks);

  const getAvatarColor = (index: number) => {
    const colors = ["teal", "pink", "purple", "orange", "blue"];
    return colors[index % colors.length];
  };

  const getDeadlineType = (deadline: string) => {
    if (deadline.includes("Today") || deadline.includes("1 day"))
      return "danger";
    if (deadline.includes("day")) return "warning";
    return "warning";
  };

  // Use userData from signup/login, fallback to settings
  const userProfile = userData
    ? {
        firstName: getFirstName(),
        lastName: userData.name.split(" ").slice(1).join(" ") || "",
        email: userData.email,
        occupation: "Electrical Engineer",
        profileImage: settings.userProfile.profileImage, // Use from settings
      }
    : {
        firstName: settings.userProfile.firstName,
        lastName: settings.userProfile.lastName,
        email: settings.userProfile.email,
        occupation: settings.userProfile.occupation,
        profileImage: settings.userProfile.profileImage, // Use from settings
      };

  const getInitials = () => {
    if (userData) {
      return `${userData.name.charAt(0)}${
        userData.name.split(" ")[1]?.charAt(0) || userData.name.charAt(1)
      }`.toUpperCase();
    }
    return `${userProfile.firstName.charAt(0)}${userProfile.lastName.charAt(
      0,
    )}`.toUpperCase();
  };

  const formatTaskTime = (startTime: string, endTime: string) => {
    return `${startTime} - ${endTime}`;
  };

  const getTotalTasks = () => tasks.length;

  const getCompletedTasks = () =>
    tasks.filter((task) => task.status === "completed").length;

  const getPendingTasks = () =>
    tasks.filter(
      (task) => task.status === "pending" || task.status === "ongoing",
    ).length;

  const handleTaskClick = (taskId: string) => {
    // Save which task was clicked for potential restore
    localStorage.setItem("last_viewed_task", taskId);
    router.push(`/pages/components/task/${taskId}`);
  };

  // Function to update dashboard preferences
  const updateSortPreference = (sortBy: "deadline" | "progress" | "title") => {
    setDashboardPreferences((prev) => ({ ...prev, sortBy }));
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <div>
            <h1>Hey {userProfile.firstName}!</h1>
            <p>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <div className="profile-picture">
            <div className="profile-avatar">
              {userProfile.profileImage ? (
                <img
                  src={userProfile.profileImage}
                  alt="Profile"
                  className="profile-image"
                />
              ) : (
                <span>{getInitials()}</span>
              )}
            </div>
          </div>
        </div>
      </header>
      {/* Stats Section */}
      <section className="stats-section">
        <div className="stat-card total">
          <h3>Total Task</h3>
          <p className="value">{getTotalTasks()}</p>
          <p className="change">+{ongoingTasks.length}</p>
        </div>
        <div className="stat-card completed">
          <CheckCircle2 className="icon" />
          <div>
            <p>Complete</p>
            <p className="value">{getCompletedTasks()}</p>
          </div>
        </div>
        <div className="stat-card pending">
          <MapPin className="icon" />
          <div>
            <p>Pending</p>
            <p className="value">{getPendingTasks()}</p>
          </div>
        </div>
      </section>

      {/* Quick Actions Section */}
      <section className="quick-actions-section">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <Link
            href="/pages/components/newTask"
            className="action-card primary"
          >
            <div className="action-icon">
              <Plus size={24} />
            </div>
            <span>New Task</span>
          </Link>
          <Link href="/pages/components/calendar" className="action-card">
            <div className="action-icon">
              <Calendar size={24} />
            </div>
            <span>Calendar</span>
          </Link>
          <Link href="/pages/components/progress" className="action-card">
            <div className="action-icon">
              <BarChart3 size={24} />
            </div>
            <span>Progress</span>
          </Link>
          <Link href="/pages/components/task" className="action-card">
            <div className="action-icon">
              <CheckCircle2 size={24} />
            </div>
            <span>All Tasks</span>
          </Link>
        </div>
      </section>

      <section className="ongoing-section">
        <div className="section-title">
          <h2>On Going ({sortedOngoingTasks.length})</h2>
          <Link href="/pages/components/task">See all</Link>
        </div>

        <div className="task-list">
          {sortedOngoingTasks.length === 0 ? (
            <div className="no-tasks">
              <p>No ongoing tasks. Create a new task to get started!</p>
              <Link
                href="/pages/components/newTask"
                className="create-task-link"
              >
                Create Your First Task
              </Link>
            </div>
          ) : (
            sortedOngoingTasks.map((task, index) => (
              <div
                key={task.id}
                className="task-item clickable"
                onClick={() => handleTaskClick(task.id)}
              >
                <div className="task-info">
                  <h3>{task.title}</h3>
                  <span
                    className={`deadline ${getDeadlineType(task.deadline)}`}
                  >
                    {task.deadline}
                  </span>
                </div>
                <div className="task-time">
                  <Clock className="icon-sm" />
                  <span>{formatTaskTime(task.startTime, task.endTime)}</span>
                </div>
                <div className="task-progress">
                  <div className="avatars">
                    {task.coworkers
                      .slice(0, 3)
                      .map((coworker, coworkerIndex) => (
                        <div
                          key={coworker}
                          className={`avatar ${getAvatarColor(coworkerIndex)}`}
                          title={`Coworker ${coworkerIndex + 1}`}
                        >
                          {coworker.replace("user", "U")}
                        </div>
                      ))}
                    {task.coworkers.length > 3 && (
                      <div className="avatar plus">
                        +{task.coworkers.length - 3}
                      </div>
                    )}
                  </div>
                  <div className="progress-bar">
                    <span>Complete {task.progress}%</span>
                    <div className="bar">
                      <div
                        className="fill"
                        style={{ width: `${task.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
