// app/alerts/page.tsx
"use client";

import {
  ChevronLeft,
  HelpCircle,
  AlertTriangle,
  Info,
  CheckCircle,
} from "lucide-react";
import React from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "../settingsContext/page";
import "../app/styles/alerts/page.css";

export default function AlertsPage() {
  const router = useRouter();
  const { settings, markAlertAsRead, markAllAlertsAsRead, clearAllAlerts } =
    useSettings();

  const handleBack = () => router.back();

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "info":
        return Info;
      case "warning":
        return AlertTriangle;
      case "error":
        return AlertTriangle;
      case "success":
        return CheckCircle;
      default:
        return HelpCircle;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case "info":
        return "#3b82f6";
      case "warning":
        return "#f59e0b";
      case "error":
        return "#ef4444";
      case "success":
        return "#10b981";
      default:
        return "#6b7280";
    }
  };

  const unreadCount = settings.alerts.list.filter(
    (alert) => !alert.read
  ).length;

  return (
    <div className="alerts-container">
      <header className="alerts-header">
        <button className="back-btn" onClick={handleBack} aria-label="Back">
          <ChevronLeft size={24} />
        </button>
        <h1>All Alerts</h1>
        {unreadCount > 0 && (
          <div
            className="unread-badge"
            aria-label={`${unreadCount} unread alerts`}
          >
            {unreadCount}
          </div>
        )}
      </header>

      <div className="alerts-content">
        <div className="alerts-actions">
          <button className="action-btn" onClick={markAllAlertsAsRead}>
            Mark All as Read
          </button>
          <button className="action-btn secondary" onClick={clearAllAlerts}>
            Clear All
          </button>
        </div>

        <div className="alerts-list">
          {settings.alerts.list.length === 0 ? (
            <div className="no-alerts">
              <HelpCircle size={48} />
              <h3>No Alerts</h3>
              <p>You're all caught up!</p>
            </div>
          ) : (
            settings.alerts.list.map((alert) => {
              const Icon = getAlertIcon(alert.type);
              const color = getAlertColor(alert.type);

              return (
                <div
                  key={alert.id}
                  className={`alert-item ${alert.read ? "read" : "unread"}`}
                  onClick={() => markAlertAsRead(alert.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) =>
                    e.key === "Enter" && markAlertAsRead(alert.id)
                  }
                >
                  <div className="alert-icon" style={{ color }}>
                    <Icon size={20} />
                  </div>
                  <div className="alert-content">
                    <h3>{alert.title}</h3>
                    <p>{alert.message}</p>
                    <span className="alert-time">{alert.time}</span>
                  </div>
                  {!alert.read && (
                    <div className="unread-dot" aria-hidden="true" />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
