// components/ProfilePage.tsx
"use client";

import {
  ChevronLeft,
  Bell,
  AlertCircle,
  LifeBuoy,
  HelpCircle,
  LogOut,
} from "lucide-react";
import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSettings } from "../settingsContext/page";
import { useTasks } from "../context/page";
import { useUserData } from "../../hooks/useUserData";
import { signOut } from "next-auth/react";

interface SettingItem {
  icon: React.ElementType;
  label: string;
  active: boolean;
  path: string;
  type: "reminder" | "notification" | "helpSupport" | "alerts" | "logout";
}

export default function ProfilePage() {
  const router = useRouter();
  const {
    settings,
    updateReminderSetting,
    updateNotificationSetting,
    updateHelpSupport,
    updateAlertsEnabled,
  } = useSettings();

  const { tasks } = useTasks();
  const { userData } = useUserData();

  // Use actual user data from signup/login
  const userProfile = userData
    ? {
        firstName: userData.name.split(" ")[0] || "User",
        lastName: userData.name.split(" ").slice(1).join(" ") || "",
        email: userData.email,
        occupation: "Electrical Engineer",
        profileImage: settings.userProfile.profileImage,
      }
    : {
        firstName: settings.userProfile.firstName,
        lastName: settings.userProfile.lastName,
        email: settings.userProfile.email,
        occupation: settings.userProfile.occupation,
        profileImage: settings.userProfile.profileImage,
      };

  const getCompletedTasks = () =>
    tasks.filter((task) => task.status === "completed").length;

  const getPendingTasks = () =>
    tasks.filter(
      (task) => task.status === "pending" || task.status === "ongoing"
    ).length;

  const settingsList: SettingItem[] = [
    {
      icon: Bell,
      label: "Reminder",
      active: settings?.reminders?.taskDueReminders,
      path: "/pages/components/reminders",
      type: "reminder",
    },
    {
      icon: AlertCircle,
      label: "Notification",
      active: settings?.notifications?.pushNotifications,
      path: "/pages/components/notifications",
      type: "notification",
    },
    {
      icon: LifeBuoy,
      label: "Help & Support",
      active: settings?.helpSupport?.enabled,
      path: "/pages/components/support",
      type: "helpSupport",
    },
    {
      icon: HelpCircle,
      label: "All Alerts",
      active: settings?.alerts?.enabled,
      path: "/pages/components/alerts",
      type: "alerts",
    },
    {
      icon: LogOut,
      label: "Logout",
      active: false,
      path: "#",
      type: "logout",
    },
  ];

  const handleBack = () => {
    router.back();
  };

  const handleLogout = async () => {
    try {
      // Clear localStorage data first
      localStorage.removeItem("taskflow-user");

      // Sign out from NextAuth
      await signOut({
        redirect: false, // We'll handle redirect manually
      });

      // Redirect to main page (page.tsx in root directory)
      router.push("/");
    } catch (error) {
      console.error("Logout failed:", error);
      // Still redirect to main page even if signOut fails
      router.push("/");
    }
  };

  const handleSettingClick = (type: string, label: string) => {
    if (type === "logout") {
      handleLogout();
      return;
    }

    // For other settings, navigate to their pages
    switch (type) {
      case "reminder":
        router.push("/pages/components/reminders");
        break;
      case "notification":
        router.push("/pages/components/notifications");
        break;
      case "helpSupport":
        router.push("/pages/components/support");
        break;
      case "alerts":
        router.push("/pages/components/alerts");
        break;
    }
  };

  const handleToggle = (
    type: string,
    currentState: boolean,
    label: string,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (type === "logout") {
      handleLogout();
      return;
    }

    console.log(`Toggling ${label} from ${currentState} to ${!currentState}`);

    switch (type) {
      case "reminder":
        updateReminderSetting("taskDueReminders", !currentState);
        break;
      case "notification":
        updateNotificationSetting("pushNotifications", !currentState);
        break;
      case "helpSupport":
        updateHelpSupport(!currentState);
        break;
      case "alerts":
        updateAlertsEnabled(!currentState);
        break;
    }
  };

  const getInitials = () => {
    if (userData) {
      return `${userData.name.charAt(0)}${
        userData.name.split(" ")[1]?.charAt(0) || userData.name.charAt(1)
      }`.toUpperCase();
    }
    return `${userProfile.firstName.charAt(0)}${userProfile.lastName.charAt(
      0
    )}`.toUpperCase();
  };

  return (
    <div className="profile-container">
      <header className="profile-header">
        <h1>Profile</h1>
      </header>

      <section className="profile-info">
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
        <h2>
          {userProfile.firstName} {userProfile.lastName}
        </h2>
        <p>{userProfile.email}</p>
        <p>{userProfile.occupation}</p>
        <button
          className="edit-profile-btn"
          onClick={() => router.push("/pages/components/editProfile")}
        >
          Edit Profile
        </button>
      </section>

      <section className="stats-card">
        <div className="stat-item">
          <h3>{getCompletedTasks()}</h3>
          <p>Task Done</p>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <h3>{getPendingTasks()}</h3>
          <p>Pending Task</p>
        </div>
      </section>

      <section className="settings-list">
        {settingsList.map((item) => (
          <div
            key={item.label}
            className={`setting-item ${
              item.type === "logout" ? "logout-item" : ""
            }`}
            onClick={() =>
              item.type !== "logout"
                ? handleSettingClick(item.type, item.label)
                : handleLogout()
            }
          >
            <div className="setting-left">
              <div
                className={`setting-icon ${
                  item.type === "logout" ? "logout-icon" : ""
                }`}
              >
                <item.icon className="icon" size={20} />
              </div>
              <span className={item.type === "logout" ? "logout-text" : ""}>
                {item.label}
              </span>
            </div>
            {item.type !== "logout" ? (
              <div
                className={`toggle ${item.active ? "active" : ""}`}
                onClick={(e) =>
                  handleToggle(item.type, item.active, item.label, e)
                }
              >
                <div className="toggle-knob"></div>
              </div>
            ) : (
              <div></div> // Empty div for alignment
            )}
          </div>
        ))}
      </section>

      <style jsx>{`
        .logout-item {
          cursor: pointer;
        }
        .logout-item:hover {
          background: #fef2f2;
        }
        .logout-icon {
          background: #fee2e2;
          color: #dc2626;
        }
        .logout-text {
          color: #dc2626;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}
