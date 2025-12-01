// app/notifications/page.tsx
"use client";

import {
  ChevronLeft,
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
} from "lucide-react";
import React from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "../settingsContext/page";
import "../app/styles/notifications/page.css";

interface NotificationSetting {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
  type: "push" | "email" | "sms";
  settingKey: keyof NotificationSettings;
}

type NotificationSettings = {
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsAlerts: boolean;
  taskUpdates: boolean;
  teamMessages: boolean;
};

export default function NotificationsPage() {
  const router = useRouter();
  const { settings, updateNotificationSetting } = useSettings();

  const notifications: NotificationSetting[] = [
    {
      id: "1",
      label: "Push Notifications",
      description: "Receive notifications on your device",
      enabled: settings.notifications.pushNotifications,
      type: "push",
      settingKey: "pushNotifications",
    },
    {
      id: "2",
      label: "Email Notifications",
      description: "Get updates via email",
      enabled: settings.notifications.emailNotifications,
      type: "email",
      settingKey: "emailNotifications",
    },
    {
      id: "3",
      label: "SMS Alerts",
      description: "Important alerts via SMS",
      enabled: settings.notifications.smsAlerts,
      type: "sms",
      settingKey: "smsAlerts",
    },
    {
      id: "4",
      label: "Task Updates",
      description: "Notifications for task changes",
      enabled: settings.notifications.taskUpdates,
      type: "push",
      settingKey: "taskUpdates",
    },
    {
      id: "5",
      label: "Team Messages",
      description: "Notifications from team members",
      enabled: settings.notifications.teamMessages,
      type: "push",
      settingKey: "teamMessages",
    },
  ];

  const handleBack = () => {
    router.back();
  };

  const toggleNotification = (
    settingKey: keyof NotificationSettings,
    currentState: boolean
  ) => {
    updateNotificationSetting(settingKey, !currentState);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "push":
        return Bell;
      case "email":
        return Mail;
      case "sms":
        return MessageSquare;
      default:
        return Smartphone;
    }
  };

  return (
    <div className="notifications-container">
      <header className="notifications-header">
        <button className="back-btn" onClick={handleBack}>
          <ChevronLeft size={24} />
        </button>
        <h1>Notifications</h1>
      </header>

      <div className="notifications-content">
        <div className="notification-header">
          <Bell className="header-icon" size={32} />
          <h2>Manage Notifications</h2>
          <p>Choose how you want to be notified about updates</p>
        </div>

        <div className="notifications-list">
          {notifications.map((notification) => {
            const IconComponent = getIcon(notification.type);
            return (
              <div key={notification.id} className="notification-item">
                <div className="notification-icon">
                  <IconComponent size={20} />
                </div>
                <div className="notification-info">
                  <h3>{notification.label}</h3>
                  <p>{notification.description}</p>
                </div>
                <div
                  className={`toggle ${notification.enabled ? "active" : ""}`}
                  onClick={() =>
                    toggleNotification(
                      notification.settingKey,
                      notification.enabled
                    )
                  }
                >
                  <div className="toggle-knob"></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="notification-settings">
          <h3>Notification Settings</h3>
          <div className="setting-options">
            <div className="setting-option">
              <span>Quiet Hours</span>
              <span className="setting-value">10:00 PM - 7:00 AM</span>
            </div>
            <div className="setting-option">
              <span>Sound</span>
              <span className="setting-value">Default</span>
            </div>
            <div className="setting-option">
              <span>Vibration</span>
              <span className="setting-value">Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
