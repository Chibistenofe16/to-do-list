"use client";

import {
  ChevronLeft,
  Calendar,
  Clock,
  Users,
  Tag,
  ListTodo,
  Repeat,
  X,
  Save,
} from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import DatePickerModal from "../DatePickerModal";
import TimePickerModal from "../TimePickerModal";
import CategoryManager from "../CategoryManager";
import CoworkerManager from "../CoworkerManager";
import { useTasks } from "../../../../ContextProvider";
import { useToast } from "../toastContext/page";
import "../app/styles/newTask/page.css";

export interface TaskData {
  id?: string;
  title: string;
  description: string;
  date: Date;
  timeZone: string;
  startTime: string;
  endTime: string;
  categories: string[];
  coworkers: string[];
  totalSubtasks: number;
  completedSubtasks: number;
  repeatDays: string[];
  isRecurring: boolean;
  recurrenceType: "continuous" | "daily-reset";
  createdAt?: Date;
  priority: "low" | "medium" | "high";  // ADD THIS LINE
  // New fields for daily reset handling
  originalTaskId?: string; // Links recurring tasks together
  recurrenceInstanceId?: string; // Unique ID for each instance
  isActiveInstance?: boolean; // Whether this is the current active instance
}

export default function NewTask() {
  const router = useRouter();
  const { addTask, tasks } = useTasks();
  const { addToast } = useToast();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timePickerType, setTimePickerType] = useState<"start" | "end">(
    "start",
  );
  const [isCreating, setIsCreating] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium"); // ADD THIS

  // Load task data from localStorage or initialize with defaults
  const [taskData, setTaskData] = useState<TaskData>(() => {
    if (typeof window !== "undefined") {
      const savedDraft = localStorage.getItem("new_task_draft");
      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft);
          // Check if draft is recent (within last 2 hours)
          if (draft.timestamp && Date.now() - draft.timestamp < 7200000) {
            setLastSaved(new Date(draft.timestamp));
            setHasUnsavedChanges(false);
            return {
              ...draft.data,
              date: new Date(draft.data.date), // Convert string back to Date
              priority: draft.data.priority || "medium", // ADD THIS
            };
          } else {
            // Clear expired draft
            localStorage.removeItem("new_task_draft");
          }
        } catch (error) {
          console.error("Error loading draft:", error);
          localStorage.removeItem("new_task_draft");
        }
      }
    }

    // Default values
    return {
      title: "",
      description: "",
      date: new Date(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      startTime: "09:00",
      endTime: "17:00",
      categories: ["Food App", "Grocery App", "Travel App"],
      coworkers: ["user1", "user2", "user3"],
      totalSubtasks: 1,
      completedSubtasks: 0,
      repeatDays: [],
      isRecurring: false,
      recurrenceType: "continuous",
      priority: "medium", // ADD THIS
    };
  });

  const daysOfWeek = [
    { key: "sun", label: "S", fullName: "Sunday" },
    { key: "mon", label: "M", fullName: "Monday" },
    { key: "tue", label: "T", fullName: "Tuesday" },
    { key: "wed", label: "W", fullName: "Wednesday" },
    { key: "thu", label: "T", fullName: "Thursday" },
    { key: "fri", label: "F", fullName: "Friday" },
    { key: "sat", label: "S", fullName: "Saturday" },
  ];

  // Save draft to localStorage when taskData changes
  useEffect(() => {
    if (hasUnsavedChanges && typeof window !== "undefined") {
      const draft = {
        data: {
          ...taskData,
          date: taskData.date.toISOString(), // Convert Date to string for storage
        },
        timestamp: Date.now(),
      };
      localStorage.setItem("new_task_draft", JSON.stringify(draft));
      setLastSaved(new Date());

      // Auto-clear after 4 hours
      const timeoutId = setTimeout(() => {
        localStorage.removeItem("new_task_draft");
      }, 14400000);

      return () => clearTimeout(timeoutId);
    }
  }, [taskData, hasUnsavedChanges]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue =
          "You have unsaved changes. Are you sure you want to leave?";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleBack = () => {
    if (hasUnsavedChanges) {
      const confirmLeave = window.confirm(
        "You have unsaved changes. Are you sure you want to leave? Your draft will be saved for 4 hours.",
      );
      if (!confirmLeave) return;
    }
    router.back();
  };

  const handleInputChange = useCallback(
    (
      field: keyof TaskData,
      value: string | number | boolean | string[] | Date,
    ) => {
      setTaskData((prev) => ({
        ...prev,
        [field]: value,
      }));
      setHasUnsavedChanges(true);
    },
    [],
  );

  const handleDateSelect = (date: Date) => {
    handleInputChange("date", date);
    setShowDatePicker(false);
  };

  const handleTimeSelect = (time: string) => {
    handleInputChange(
      timePickerType === "start" ? "startTime" : "endTime",
      time,
    );
    setShowTimePicker(false);
  };

  const handleCategoriesChange = (categories: string[]) => {
    handleInputChange("categories", categories);
  };

  const handleCoworkersChange = (coworkers: string[]) => {
    handleInputChange("coworkers", coworkers);
  };

  const toggleDaySelection = (dayKey: string) => {
    setTaskData((prev) => {
      const newRepeatDays = prev.repeatDays.includes(dayKey)
        ? prev.repeatDays.filter((d) => d !== dayKey)
        : [...prev.repeatDays, dayKey];

      const isRecurring = newRepeatDays.length > 0;

      return {
        ...prev,
        repeatDays: newRepeatDays,
        isRecurring,
      };
    });
    setHasUnsavedChanges(true);
  };

  const selectAllDays = () => {
    const allDays = daysOfWeek.map((day) => day.key);
    setTaskData((prev) => ({
      ...prev,
      repeatDays: allDays,
      isRecurring: true,
    }));
    setHasUnsavedChanges(true);
  };

  const clearAllDays = () => {
    setTaskData((prev) => ({
      ...prev,
      repeatDays: [],
      isRecurring: false,
    }));
    setHasUnsavedChanges(true);
  };

  const validateTaskData = (): boolean => {
    if (!taskData.title.trim()) {
      addToast("Please enter a task title", "warning");
      return false;
    }

    if (taskData.totalSubtasks < 1) {
      addToast("Number of subtasks must be at least 1", "warning");
      return false;
    }

    // Validate time range
    if (taskData.startTime >= taskData.endTime) {
      addToast("End time must be after start time", "warning");
      return false;
    }

    // Validate date is not too far in the past
    const selectedDate = new Date(taskData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      const confirmPastDate = window.confirm(
        "The selected date is in the past. Are you sure you want to use this date?",
      );
      if (!confirmPastDate) return false;
    }

    return true;
  };

  const handleCreateTask = async () => {
    if (!validateTaskData()) return;

    setIsCreating(true);

    try {
      const originalTaskId = Date.now().toString();

      // If it's a recurring task, create only ONE instance (the next occurrence)
      if (taskData.isRecurring && taskData.repeatDays.length > 0) {
        const nextTask = createNextRecurringInstance(originalTaskId);
        if (nextTask) {
          addTask(nextTask);
          addToast(
            taskData.recurrenceType === "daily-reset"
              ? "Daily reset task created! It will reset at midnight."
              : "Recurring task created! Progress continues across days.",
            "success",
          );
        }
      } else {
        // Single task
        const newTask: TaskData = {
          ...taskData,
          id: originalTaskId,
          completedSubtasks: 0,
          createdAt: new Date(),
          priority: taskData.priority || "medium", // ADD THIS
        };
        addTask(newTask);
        addToast("Task created successfully!", "success");
      }

      // Clear draft and navigate to dashboard
      localStorage.removeItem("new_task_draft");
      setHasUnsavedChanges(false);

      setTimeout(() => {
        router.push("/pages/dashboard");
      }, 1500);
    } catch (error) {
      console.error("Error creating task:", error);
      addToast("Failed to create task. Please try again.", "error");
    } finally {
      setIsCreating(false);
    }
  };

  // Manual save draft function
  const handleSaveDraft = () => {
    const draft = {
      data: {
        ...taskData,
        date: taskData.date.toISOString(),
      },
      timestamp: Date.now(),
    };
    localStorage.setItem("new_task_draft", JSON.stringify(draft));
    setLastSaved(new Date());
    setHasUnsavedChanges(false);
    addToast("Draft saved successfully!", "success");
  };

  // Clear draft function
  const handleClearDraft = () => {
    const confirmClear = window.confirm(
      "Are you sure you want to clear all fields? This cannot be undone.",
    );
    if (!confirmClear) return;

    setTaskData({
      title: "",
      description: "",
      date: new Date(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      startTime: "09:00",
      endTime: "17:00",
      categories: ["Food App", "Grocery App", "Travel App"],
      coworkers: ["user1", "user2", "user3"],
      totalSubtasks: 1,
      completedSubtasks: 0,
      repeatDays: [],
      isRecurring: false,
      recurrenceType: "continuous",
      priority: "medium", // ADD THIS
    });
    localStorage.removeItem("new_task_draft");
    setHasUnsavedChanges(false);
    setLastSaved(null);
    addToast("Form cleared", "info");
  };

  // Create only ONE recurring instance (the next occurrence)
  const createNextRecurringInstance = (
    originalTaskId: string,
  ): TaskData | null => {
    const nextDate = getNextOccurrenceDate();
    if (!nextDate) return null;

    return {
      ...taskData,
      id: `${originalTaskId}-${nextDate.getTime()}`, // Unique ID with timestamp
      date: nextDate,
      completedSubtasks: 0,
      createdAt: new Date(),
      originalTaskId,
      recurrenceInstanceId: `${nextDate.getTime()}`,
      isActiveInstance: true,
      priority: taskData.priority || "medium", // ADD THIS
    };
  };

  // Find the next occurrence date based on selected days
  const getNextOccurrenceDate = (): Date | null => {
    const today = new Date();
    const todayKey = daysOfWeek[today.getDay()].key;

    // Check if today is selected and time hasn't passed
    if (taskData.repeatDays.includes(todayKey)) {
      const [startHour, startMinute] = taskData.startTime
        .split(":")
        .map(Number);
      const taskStartTime = new Date();
      taskStartTime.setHours(startHour, startMinute, 0, 0);

      // If task start time hasn't passed today, use today
      if (today < taskStartTime) {
        return taskStartTime;
      }
    }

    // Find the next selected day within the next 7 days
    for (let i = 1; i <= 7; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      const nextDayKey = daysOfWeek[nextDate.getDay()].key;

      if (taskData.repeatDays.includes(nextDayKey)) {
        const [startHour, startMinute] = taskData.startTime
          .split(":")
          .map(Number);
        nextDate.setHours(startHour, startMinute, 0, 0);
        return nextDate;
      }
    }

    return null;
  };

  const getSelectedDaysText = () => {
    if (taskData.repeatDays.length === 0) return "No days selected";
    if (taskData.repeatDays.length === 7) return "Every day";

    const selectedDays = daysOfWeek
      .filter((day) => taskData.repeatDays.includes(day.key))
      .map((day) => day.fullName);

    if (selectedDays.length <= 2) {
      return selectedDays.join(", ");
    } else {
      return `${selectedDays.length} days selected`;
    }
  };

  const openTimePicker = (type: "start" | "end") => {
    setTimePickerType(type);
    setShowTimePicker(true);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  const getTimeZoneLabel = () => {
    const timeZone = taskData.timeZone;
    const offset = new Date().getTimezoneOffset();
    const absOffset = Math.abs(offset);
    const hours = Math.floor(absOffset / 60);
    const minutes = absOffset % 60;
    const sign = offset <= 0 ? "+" : "-";

    return `UTC${sign}${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
  };

  // ADD THIS SECTION - Priority selector
  const handlePriorityChange = (newPriority: "low" | "medium" | "high") => {
    setTaskData((prev) => ({
      ...prev,
      priority: newPriority,
    }));
    setHasUnsavedChanges(true);
  };

  return (
    <div className="newtask-container">
      <header className="newtask-header">
        <button className="back-btn" onClick={handleBack} type="button">
          <ChevronLeft className="icon" />
        </button>
        <div className="header-title">
          <h1>Create new task</h1>
          {hasUnsavedChanges && (
            <span className="unsaved-changes-badge">Unsaved Changes</span>
          )}
          {lastSaved && (
            <small className="last-saved">
              Draft saved:{" "}
              {lastSaved.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </small>
          )}
        </div>
        <div className="header-actions">
          <button
            className="save-draft-btn"
            onClick={handleSaveDraft}
            disabled={!hasUnsavedChanges}
            type="button"
            title="Save draft"
          >
            <Save size={18} />
          </button>
          <button
            className="clear-btn"
            onClick={handleClearDraft}
            type="button"
            title="Clear all fields"
          >
            <X size={18} />
          </button>
        </div>
      </header>

      <main className="newtask-form">
        <div className="form-group">
          <label htmlFor="task-title">Task Title *</label>
          <input
            id="task-title"
            type="text"
            placeholder="Finance App Design"
            value={taskData.title}
            onChange={(e) => handleInputChange("title", e.target.value)}
            required
            maxLength={100}
            className={taskData.title ? "field-changed" : ""}
          />
          <small className="helper-text">
            {taskData.title.length}/100 characters
          </small>
        </div>

        <div className="form-group">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            rows={4}
            placeholder="Join us in solving the challenges that Food Industry..."
            value={taskData.description}
            onChange={(e) => handleInputChange("description", e.target.value)}
            maxLength={500}
            className={taskData.description ? "field-changed" : ""}
          ></textarea>
          <small className="helper-text">
            {taskData.description.length}/500 characters
          </small>
        </div>

        {/* ADD THIS - Priority selector */}
        <div className="form-group">
          <label>Priority</label>
          <div className="priority-selector">
            <button
              type="button"
              className={`priority-btn low ${
                taskData.priority === "low" ? "selected" : ""
              }`}
              onClick={() => handlePriorityChange("low")}
            >
              Low
            </button>
            <button
              type="button"
              className={`priority-btn medium ${
                taskData.priority === "medium" ? "selected" : ""
              }`}
              onClick={() => handlePriorityChange("medium")}
            >
              Medium
            </button>
            <button
              type="button"
              className={`priority-btn high ${
                taskData.priority === "high" ? "selected" : ""
              }`}
              onClick={() => handlePriorityChange("high")}
            >
              High
            </button>
          </div>
        </div>

        <div className="form-group">
          <label>Co-Worker</label>
          <CoworkerManager
            coworkers={taskData.coworkers}
            onChange={handleCoworkersChange}
          />
          <small className="helper-text">
            {taskData.coworkers.length} coworkers selected
          </small>
        </div>

        <div className="grid-2">
          <div
            className="info-box clickable"
            onClick={() => setShowDatePicker(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && setShowDatePicker(true)}
          >
            <Calendar className="icon" />
            <div>
              <small>Date</small>
              <p>{formatDate(taskData.date)}</p>
            </div>
          </div>
          <div className="info-box">
            <Clock className="icon" />
            <div>
              <small>Time Zone</small>
              <p>{getTimeZoneLabel()}</p>
            </div>
          </div>
        </div>

        <div className="grid-2">
          <div
            className="time-box clickable"
            onClick={() => openTimePicker("start")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && openTimePicker("start")}
          >
            <small>Task Start</small>
            <p>{taskData.startTime}</p>
          </div>
          <div
            className="time-box clickable"
            onClick={() => openTimePicker("end")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && openTimePicker("end")}
          >
            <small>Task End</small>
            <p>{taskData.endTime}</p>
          </div>
        </div>

        {/* Days of Week Selector */}
        <div className="form-group">
          <div className="days-header">
            <label>Repeat on Days</label>
            <div className="days-actions">
              <button
                type="button"
                className="days-action-btn"
                onClick={selectAllDays}
              >
                All
              </button>
              <button
                type="button"
                className="days-action-btn"
                onClick={clearAllDays}
              >
                Clear
              </button>
            </div>
          </div>
          <div className="days-selector">
            {daysOfWeek.map((day) => (
              <button
                key={day.key}
                type="button"
                className={`day-btn ${
                  taskData.repeatDays.includes(day.key) ? "selected" : ""
                }`}
                onClick={() => toggleDaySelection(day.key)}
                title={day.fullName}
                aria-pressed={taskData.repeatDays.includes(day.key)}
              >
                {day.label}
              </button>
            ))}
          </div>
          <small className="helper-text">
            {taskData.repeatDays.length > 0 ? (
              <>
                <strong>Recurring task:</strong> {getSelectedDaysText()} at{" "}
                {taskData.startTime}
                <br />
                {taskData.recurrenceType === "daily-reset" ? (
                  <em>Task will reset daily at midnight</em>
                ) : (
                  <em>Progress continues across days</em>
                )}
              </>
            ) : (
              "Select days for recurring tasks"
            )}
          </small>
        </div>

        {/* Recurrence Type Selector */}
        {taskData.isRecurring && (
          <div className="form-group">
            <label>Recurrence Type</label>
            <div className="recurrence-type-selector">
              <button
                type="button"
                className={`recurrence-option ${
                  taskData.recurrenceType === "continuous" ? "selected" : ""
                }`}
                onClick={() =>
                  handleInputChange("recurrenceType", "continuous")
                }
              >
                <div className="option-content">
                  <h4>Continuous Progress</h4>
                  <p>
                    Progress carries over to next day (e.g., Learning courses,
                    long projects)
                  </p>
                </div>
              </button>

              <button
                type="button"
                className={`recurrence-option ${
                  taskData.recurrenceType === "daily-reset" ? "selected" : ""
                }`}
                onClick={() =>
                  handleInputChange("recurrenceType", "daily-reset")
                }
              >
                <div className="option-content">
                  <h4>Daily Reset</h4>
                  <p>
                    Starts fresh each day at 00:00 (e.g., Wake up, daily
                    exercises)
                  </p>
                </div>
              </button>
            </div>
            <small className="helper-text">
              {taskData.recurrenceType === "continuous"
                ? "Your progress will continue from where you left off each day. Only one task instance will be active at a time."
                : "Task will reset to 0% progress at midnight each day. Only one instance will be active at a time."}
            </small>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="subtasks-count">Number of Subtasks</label>
          <div className="subtasks-input">
            <ListTodo className="icon" size={20} />
            <input
              id="subtasks-count"
              type="number"
              min="1"
              max="100"
              placeholder="Enter number of subtasks"
              value={taskData.totalSubtasks}
              onChange={(e) =>
                handleInputChange(
                  "totalSubtasks",
                  Math.max(1, parseInt(e.target.value) || 1),
                )
              }
              className={taskData.totalSubtasks !== 1 ? "field-changed" : ""}
            />
          </div>
          <small className="helper-text">
            This will be used to calculate progress as you complete subtasks.
            {taskData.isRecurring && taskData.recurrenceType === "daily-reset"
              ? " Each day will have this many subtasks starting from 0."
              : taskData.isRecurring
                ? " Progress will continue across days in a single task instance."
                : ""}
          </small>
        </div>

        <div className="form-group">
          <label>Category</label>
          <CategoryManager
            categories={taskData.categories}
            onChange={handleCategoriesChange}
          />
          <small className="helper-text">
            {taskData.categories.length} categories selected
          </small>
        </div>

        <div className="draft-notice">
          <small>
            ✨ Your work is automatically saved as a draft. Drafts expire after
            4 hours of inactivity.
          </small>
        </div>

        <button
          className="create-task-btn"
          onClick={handleCreateTask}
          disabled={isCreating || !taskData.title.trim()}
          type="button"
        >
          {isCreating
            ? "Creating Task..."
            : taskData.isRecurring
              ? "Create Recurring Task"
              : "Create Task"}
        </button>
      </main>

      {showDatePicker && (
        <DatePickerModal
          selectedDate={taskData.date}
          onSelect={handleDateSelect}
          onClose={() => setShowDatePicker(false)}
        />
      )}

      {showTimePicker && (
        <TimePickerModal
          selectedTime={
            timePickerType === "start" ? taskData.startTime : taskData.endTime
          }
          onSelect={handleTimeSelect}
          onClose={() => setShowTimePicker(false)}
        />
      )}
    </div>
  );
}