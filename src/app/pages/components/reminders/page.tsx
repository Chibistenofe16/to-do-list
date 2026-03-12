// app/reminders/page.tsx
"use client";

import {
  ChevronLeft,
  Bell,
  Clock,
  Calendar,
  Plus,
  Settings,
} from "lucide-react";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "../settingsContext/page";
import "../app/styles/reminders/page.css";

interface ReminderSetting {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
  time?: string;
  settingKey: keyof ReminderSettings;
  type: "time" | "toggle" | "schedule";
}

type ReminderSettings = {
  taskDueReminders: boolean;
  dailySummary: boolean;
  weeklyReport: boolean;
  overdueTasks: boolean;
  customReminders: Array<{
    id: string;
    title: string;
    time: string;
    days: string[];
    enabled: boolean;
  }>;
};

export default function RemindersPage() {
  const router = useRouter();
  const {
    settings,
    updateReminderSetting,
    addCustomReminder,
    updateCustomReminder,
  } = useSettings();
  const [showCustomReminderModal, setShowCustomReminderModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newReminder, setNewReminder] = useState({
    title: "",
    time: "09:00",
    days: [] as string[],
  });

  const reminders: ReminderSetting[] = [
    {
      id: "1",
      label: "Task Due Reminders",
      description: "Get notified when tasks are due",
      enabled: settings.reminders.taskDueReminders,
      time: "30 minutes before",
      settingKey: "taskDueReminders",
      type: "toggle",
    },
    {
      id: "2",
      label: "Daily Summary",
      description: "Receive daily task summary",
      enabled: settings.reminders.dailySummary,
      time: "9:00 AM",
      settingKey: "dailySummary",
      type: "time",
    },
    {
      id: "3",
      label: "Weekly Report",
      description: "Weekly progress report",
      enabled: settings.reminders.weeklyReport,
      time: "Monday 10:00 AM",
      settingKey: "weeklyReport",
      type: "schedule",
    },
    {
      id: "4",
      label: "Overdue Tasks",
      description: "Notifications for overdue tasks",
      enabled: settings.reminders.overdueTasks,
      time: "Every 2 hours",
      settingKey: "overdueTasks",
      type: "toggle",
    },
  ];

  const daysOfWeek = [
    { key: "mon", label: "M" },
    { key: "tue", label: "T" },
    { key: "wed", label: "W" },
    { key: "thu", label: "T" },
    { key: "fri", label: "F" },
    { key: "sat", label: "S" },
    { key: "sun", label: "S" },
  ];

  const handleBack = () => {
    router.back();
  };

  const toggleReminder = (
    settingKey: keyof ReminderSettings,
    currentState: boolean,
  ) => {
    updateReminderSetting(settingKey, !currentState);
  };

  const handleTimeSetting = (settingKey: keyof ReminderSettings) => {
    // For time-based settings, open a time picker
    const newTime = prompt(`Set time for ${settingKey}:`, "09:00");
    if (newTime) {
      // In a real app, you would update the time setting
      console.log(`Setting ${settingKey} to ${newTime}`);
      // updateReminderTime(settingKey, newTime);
    }
  };

  const handleScheduleSetting = (settingKey: keyof ReminderSettings) => {
    setShowScheduleModal(true);
    // Pre-fill with current settings if available
  };

  const handleCreateCustomReminder = () => {
    if (newReminder.title.trim() && newReminder.time) {
      const customReminder = {
        id: Date.now().toString(),
        title: newReminder.title,
        time: newReminder.time,
        days: newReminder.days,
        enabled: true,
        createdAt: new Date().toISOString(),
      };

      addCustomReminder(customReminder);
      setNewReminder({ title: "", time: "09:00", days: [] });
      setShowCustomReminderModal(false);
    }
  };

  const toggleDaySelection = (dayKey: string) => {
    setNewReminder((prev) => ({
      ...prev,
      days: prev.days.includes(dayKey)
        ? prev.days.filter((d) => d !== dayKey)
        : [...prev.days, dayKey],
    }));
  };

  const handleManageSchedule = () => {
    // Navigate to a dedicated schedule management page or open modal
    alert("Schedule management feature would open here!");
    // router.push('/schedule-management');
  };

  const handleCustomReminderToggle = (
    reminderId: string,
    currentState: boolean,
  ) => {
    updateCustomReminder(reminderId, { enabled: !currentState });
  };

  const handleEditCustomReminder = (reminder: any) => {
    setNewReminder({
      title: reminder.title,
      time: reminder.time,
      days: reminder.days,
    });
    setShowCustomReminderModal(true);
    // You might want to track which reminder is being edited
  };

  return (
    <div className="reminders-container">
      <header className="reminders-header">
        <button className="back-btn" onClick={handleBack}>
          <ChevronLeft size={24} />
        </button>
        <h1>Reminders</h1>
      </header>

      <div className="reminders-content">
        <div className="feature-intro">
          <Bell className="intro-icon" size={32} />
          <h2>Stay On Track</h2>
          <p>Set reminders to never miss important deadlines and tasks</p>
        </div>

        {/* Default Reminders */}
        <div className="reminders-section">
          <h3>Default Reminders</h3>
          <div className="reminders-list">
            {reminders.map((reminder) => (
              <div key={reminder.id} className="reminder-item">
                <div className="reminder-info">
                  <h3>{reminder.label}</h3>
                  <p>{reminder.description}</p>
                  {reminder.time && (
                    <div className="reminder-time">
                      <Clock size={14} />
                      <span>{reminder.time}</span>
                    </div>
                  )}
                </div>
                <div className="reminder-actions">
                  {reminder.type === "time" && (
                    <button
                      className="time-btn"
                      onClick={() => handleTimeSetting(reminder.settingKey)}
                    >
                      <Clock size={16} />
                    </button>
                  )}
                  {reminder.type === "schedule" && (
                    <button
                      className="schedule-btn"
                      onClick={() => handleScheduleSetting(reminder.settingKey)}
                    >
                      <Calendar size={16} />
                    </button>
                  )}
                  <div
                    className={`toggle ${reminder.enabled ? "active" : ""}`}
                    onClick={() =>
                      toggleReminder(reminder.settingKey, reminder.enabled)
                    }
                  >
                    <div className="toggle-knob"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Reminders */}
        <div className="reminders-section">
          <div className="section-header">
            <h3>Custom Reminders</h3>
            <button
              className="add-btn"
              onClick={() => setShowCustomReminderModal(true)}
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="reminders-list">
            {settings.reminders.customReminders?.map((reminder) => (
              <div key={reminder.id} className="reminder-item custom">
                <div className="reminder-info">
                  <h3>{reminder.title}</h3>
                  <p>Custom reminder</p>
                  <div className="reminder-time">
                    <Clock size={14} />
                    <span>
                      {reminder.time} •{" "}
                      {reminder.days.length > 0
                        ? reminder.days.join(", ")
                        : "Daily"}
                    </span>
                  </div>
                </div>
                <div className="reminder-actions">
                  <button
                    className="edit-btn"
                    onClick={() => handleEditCustomReminder(reminder)}
                  >
                    <Settings size={16} />
                  </button>
                  <div
                    className={`toggle ${reminder.enabled ? "active" : ""}`}
                    onClick={() =>
                      handleCustomReminderToggle(reminder.id, reminder.enabled)
                    }
                  >
                    <div className="toggle-knob"></div>
                  </div>
                </div>
              </div>
            ))}
            {(!settings.reminders.customReminders ||
              settings.reminders.customReminders.length === 0) && (
              <div className="empty-state">
                <Bell size={24} />
                <p>No custom reminders yet</p>
                <button
                  className="text-btn"
                  onClick={() => setShowCustomReminderModal(true)}
                >
                  Create your first reminder
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="action-buttons">
            <button
              className="action-btn"
              onClick={() => setShowCustomReminderModal(true)}
            >
              <Calendar size={20} />
              <span>Set Custom Reminder</span>
            </button>
            <button
              className="action-btn secondary"
              onClick={handleManageSchedule}
            >
              <Clock size={20} />
              <span>Manage Schedule</span>
            </button>
          </div>
        </div>
      </div>

      {/* Custom Reminder Modal */}
      {showCustomReminderModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Create Custom Reminder</h3>
            <div className="form-group">
              <label>Reminder Title</label>
              <input
                type="text"
                placeholder="Enter reminder title"
                value={newReminder.title}
                onChange={(e) =>
                  setNewReminder((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label>Time</label>
              <input
                type="time"
                value={newReminder.time}
                onChange={(e) =>
                  setNewReminder((prev) => ({ ...prev, time: e.target.value }))
                }
              />
            </div>
            <div className="form-group">
              <label>Repeat Days</label>
              <div className="days-selector">
                {daysOfWeek.map((day) => (
                  <button
                    key={day.key}
                    type="button"
                    className={`day-btn ${
                      newReminder.days.includes(day.key) ? "selected" : ""
                    }`}
                    onClick={() => toggleDaySelection(day.key)}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowCustomReminderModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleCreateCustomReminder}
                disabled={!newReminder.title.trim()}
              >
                Create Reminder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Manage Schedule</h3>
            <div className="schedule-options">
              <div className="schedule-option">
                <label>Notification Frequency</label>
                <select>
                  <option>Every 2 hours</option>
                  <option>Every 4 hours</option>
                  <option>Every 6 hours</option>
                  <option>Once daily</option>
                </select>
              </div>
              <div className="schedule-option">
                <label>Start Time</label>
                <input type="time" defaultValue="09:00" />
              </div>
              <div className="schedule-option">
                <label>End Time</label>
                <input type="time" defaultValue="18:00" />
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowScheduleModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  // Save schedule settings
                  setShowScheduleModal(false);
                }}
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
