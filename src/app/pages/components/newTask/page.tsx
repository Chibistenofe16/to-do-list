// components/NewTask.tsx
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
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DatePickerModal from "../DatePickerModal";
import TimePickerModal from "../TimePickerModal";
import CategoryManager from "../CategoryManager";
import CoworkerManager from "../CoworkerManager";
import { useTasks } from "../context/page";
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
    "start"
  );
  const [isCreating, setIsCreating] = useState(false);
  const [taskData, setTaskData] = useState<TaskData>({
    title: "",
    description: "",
    date: new Date(),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    startTime: "09:00",
    endTime: "17:00",
    categories: [],
    coworkers: [],
    totalSubtasks: 1,
    completedSubtasks: 0,
    repeatDays: [],
    isRecurring: false,
    recurrenceType: "continuous",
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

  // Set default categories on component mount
  useEffect(() => {
    setTaskData((prev) => ({
      ...prev,
      categories: ["Food App", "Grocery App", "Travel App"],
      coworkers: ["user1", "user2", "user3"],
    }));
  }, []);

  const handleBack = () => {
    router.back();
  };

  const handleInputChange = (
    field: keyof TaskData,
    value: string | number | boolean | string[]
  ) => {
    setTaskData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateSelect = (date: Date) => {
    setTaskData((prev) => ({ ...prev, date }));
    setShowDatePicker(false);
  };

  const handleTimeSelect = (time: string) => {
    setTaskData((prev) => ({
      ...prev,
      [timePickerType === "start" ? "startTime" : "endTime"]: time,
    }));
    setShowTimePicker(false);
  };

  const handleCategoriesChange = (categories: string[]) => {
    setTaskData((prev) => ({ ...prev, categories }));
  };

  const handleCoworkersChange = (coworkers: string[]) => {
    setTaskData((prev) => ({ ...prev, coworkers }));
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
  };

  const selectAllDays = () => {
    const allDays = daysOfWeek.map((day) => day.key);
    setTaskData((prev) => ({
      ...prev,
      repeatDays: allDays,
      isRecurring: true,
    }));
  };

  const clearAllDays = () => {
    setTaskData((prev) => ({
      ...prev,
      repeatDays: [],
      isRecurring: false,
    }));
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
            "success"
          );
        }
      } else {
        // Single task
        const newTask: TaskData = {
          ...taskData,
          id: originalTaskId,
          completedSubtasks: 0,
          createdAt: new Date(),
        };
        addTask(newTask);
        addToast("Task created successfully!", "success");
      }

      // Navigate to dashboard after a short delay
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

  // NEW: Create only ONE recurring instance (the next occurrence)
  const createNextRecurringInstance = (
    originalTaskId: string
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
    };
  };

  // NEW: Find the next occurrence date based on selected days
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

  // REMOVED: Old createRecurringTasks function that created multiple instances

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

  return (
    <div className="newtask-container">
      <header className="newtask-header">
        <button className="back-btn" onClick={handleBack} type="button">
          <ChevronLeft className="icon" />
        </button>
        <h1>Create new task</h1>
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
          ></textarea>
          <small className="helper-text">
            {taskData.description.length}/500 characters
          </small>
        </div>

        <div className="form-group">
          <label>Co-Worker</label>
          <CoworkerManager
            coworkers={taskData.coworkers}
            onChange={handleCoworkersChange}
          />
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
                  Math.max(1, parseInt(e.target.value) || 1)
                )
              }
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
