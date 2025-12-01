// app/pages/components/ToastContainer.tsx
"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { useToast } from "../toastContext/page";

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();
  const [visibleToasts, setVisibleToasts] = useState<Set<string>>(new Set());

  // Update visible toasts when toasts change
  useEffect(() => {
    const newVisibleToasts = new Set(visibleToasts);
    toasts.forEach((toast) => {
      if (!visibleToasts.has(toast.id)) {
        newVisibleToasts.add(toast.id);
      }
    });
    setVisibleToasts(newVisibleToasts);
  }, [toasts]);

  const handleRemoveToast = (id: string) => {
    setVisibleToasts((prev) => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });

    // Wait for exit animation to complete before removing from context
    setTimeout(() => {
      removeToast(id);
    }, 300);
  };

  const getToastStyles = (type: string) => {
    switch (type) {
      case "success":
        return {
          background: "bg-white dark:bg-gray-800",
          border: "border-l-4 border-l-green-500",
          icon: <CheckCircle className="w-5 h-5 text-green-500" />,
          text: "text-gray-800 dark:text-white",
        };
      case "error":
        return {
          background: "bg-white dark:bg-gray-800",
          border: "border-l-4 border-l-red-500",
          icon: <XCircle className="w-5 h-5 text-red-500" />,
          text: "text-gray-800 dark:text-white",
        };
      case "warning":
        return {
          background: "bg-white dark:bg-gray-800",
          border: "border-l-4 border-l-yellow-500",
          icon: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
          text: "text-gray-800 dark:text-white",
        };
      case "info":
        return {
          background: "bg-white dark:bg-gray-800",
          border: "border-l-4 border-l-blue-500",
          icon: <Info className="w-5 h-5 text-blue-500" />,
          text: "text-gray-800 dark:text-white",
        };
      default:
        return {
          background: "bg-white dark:bg-gray-800",
          border: "border-l-4 border-l-gray-500",
          icon: <Info className="w-5 h-5 text-gray-500" />,
          text: "text-gray-800 dark:text-white",
        };
    }
  };

  return (
    <div className="toast-container">
      {toasts.map((toast) => {
        const styles = getToastStyles(toast.type);
        const isVisible = visibleToasts.has(toast.id);

        return (
          <div
            key={toast.id}
            className={`toast ${styles.background} ${styles.border} ${
              styles.text
            } shadow-2xl ${isVisible ? "toast-enter" : "toast-exit"}`}
          >
            <div className="toast-content">
              <div className="toast-icon">{styles.icon}</div>
              <div className="toast-message-container">
                <p className="toast-message">{toast.message}</p>
              </div>
              <button
                className="toast-close"
                onClick={() => handleRemoveToast(toast.id)}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="toast-progress">
              <div
                className="toast-progress-bar"
                style={{
                  animation: `shrinkWidth ${
                    toast.duration || 4000
                  }ms linear forwards`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
