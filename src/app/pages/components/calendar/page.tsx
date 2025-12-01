"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isToday,
} from "date-fns";
import { useTasks } from "../context/page";
import { useRouter } from "next/navigation";
import BottomNav from "../bottomNav/page";
import "../app/styles/calendar/page.css";

// Define the Task type here (or import from context if you have it)
interface Task {
  id: string;
  title: string;
  date?: string;
  status?: "ongoing" | "completed" | "pending";
  priority?: "high" | "medium" | "low";
  startTime?: string;
  endTime?: string;
  // add other fields if needed
}

export default function CalendarPage() {
  const router = useRouter();
  const { tasks } = useTasks();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayOffset = getDay(monthStart); // 0 = Sunday

  // Filter tasks for a specific day
  const getTasksForDay = (date: Date): Task[] => {
    return tasks.filter((task) => {
      if (!task.date) return false;
      const taskDate = new Date(task.date);
      return (
        taskDate.getFullYear() === date.getFullYear() &&
        taskDate.getMonth() === date.getMonth() &&
        taskDate.getDate() === date.getDate()
      );
    });
  };

  const goPrev = () =>
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1));
  const goNext = () =>
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1));
  const goToday = () => setCurrentDate(new Date());

  const handleAddEvent = () => {
    router.push("/pages/components/newTask");
  };

  const handleDateClick = (date: Date) => {
    const dayTasks = getTasksForDay(date);
    if (dayTasks.length > 0) {
      setSelectedDate(date);
      setShowTaskModal(true);
    }
  };

  const closeTaskModal = () => {
    setShowTaskModal(false);
    setSelectedDate(null);
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "#10b981"; // green-500
      case "ongoing":
        return "#3b82f6"; // blue-500
      case "pending":
        return "#f59e0b"; // amber-500
      default:
        return "#6b7280"; // gray-500
    }
  };

  const getTaskPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "#ef4444"; // red-500
      case "medium":
        return "#f59e0b"; // amber-500
      case "low":
        return "#10b981"; // green-500
      default:
        return "#6b7280"; // gray-500
    }
  };

  const selectedDateTasks = selectedDate ? getTasksForDay(selectedDate) : [];

  return (
    <div className="page-container">
      <div className="calendar-page">
        {/* Header */}
        <header className="calendar-header">
          <div className="header-top">
            <h1 className="page-title">Calendar</h1>
            <button className="add-event-btn" onClick={handleAddEvent}>
              <Plus size={20} />
              Add event
            </button>
          </div>
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input type="text" placeholder="Search" className="search-input" />
            <kbd className="kbd">Command K</kbd>
          </div>
          <div className="filters">
            {["All events", "Ongoing", "Completed", "Pending"].map((f) => (
              <button
                key={f}
                className={`filter-btn ${f === "All events" ? "active" : ""}`}
              >
                {f}
              </button>
            ))}
          </div>
        </header>

        {/* Calendar Body */}
        <div className="calendar-body">
          <div className="month-header">
            <h2 className="month-title">
              {format(currentDate, "MMMM yyyy")}
              <span className="today-date">
                {format(monthStart, "MMM d")} –{" "}
                {format(monthEnd, "MMM d, yyyy")}
              </span>
            </h2>
            <div className="month-controls">
              <button className="view-btn active">Month view</button>
              <button onClick={goPrev} className="nav-btn">
                <ChevronLeft size={20} />
              </button>
              <button onClick={goToday} className="today-btn">
                Today
              </button>
              <button onClick={goNext} className="nav-btn">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* Weekdays – Monday first */}
          <div className="weekdays">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="weekday">
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="days-grid">
            {/* Empty cells for Monday-start */}
            {Array.from({
              length: startDayOffset === 0 ? 6 : startDayOffset - 1,
            }).map((_, i) => (
              <div key={`empty-${i}`} className="day-cell empty" />
            ))}

            {monthDays.map((date) => {
              const dayTasks = getTasksForDay(date);
              const today = isToday(date);
              const hasTasks = dayTasks.length > 0;

              return (
                <div
                  key={date.toISOString()}
                  className={`day-cell ${today ? "today" : ""} ${
                    hasTasks ? "has-tasks" : ""
                  }`}
                  onClick={() => handleDateClick(date)}
                >
                  <span className={`day-number ${today ? "today-number" : ""}`}>
                    {format(date, "d")}
                  </span>
                  {hasTasks && (
                    <div className="task-dots">
                      {dayTasks.slice(0, 4).map((task) => {
                        // Use status-based colors from your dashboard
                        const color = getTaskStatusColor(
                          task.status || "ongoing"
                        );
                        return (
                          <div
                            key={task.id}
                            className="dot"
                            style={{ backgroundColor: color }}
                            title={task.title}
                          />
                        );
                      })}
                      {dayTasks.length > 4 && (
                        <span className="more-tasks">
                          +{dayTasks.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && selectedDate && (
        <div className="task-modal-overlay">
          <div className="task-modal">
            <div className="task-modal-header">
              <h3>Tasks for {format(selectedDate, "MMMM d, yyyy")}</h3>
              <button className="close-btn" onClick={closeTaskModal}>
                <X size={20} />
              </button>
            </div>
            <div className="task-list">
              {selectedDateTasks.length === 0 ? (
                <p className="no-tasks">No tasks for this date</p>
              ) : (
                selectedDateTasks.map((task) => (
                  <div key={task.id} className="task-item">
                    <div
                      className="task-color-indicator"
                      style={{
                        backgroundColor: getTaskStatusColor(
                          task.status || "ongoing"
                        ),
                      }}
                    ></div>
                    <div className="task-content">
                      <h4 className="task-title">{task.title}</h4>
                      <div className="task-meta">
                        <span className="task-status">{task.status}</span>
                        {task.startTime && task.endTime && (
                          <span className="task-time">
                            {task.startTime} - {task.endTime}
                          </span>
                        )}
                        {task.priority && (
                          <span
                            className="task-priority"
                            style={{
                              color: getTaskPriorityColor(task.priority),
                            }}
                          >
                            {task.priority}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="task-modal-actions">
              <button className="add-task-btn" onClick={handleAddEvent}>
                <Plus size={16} />
                Add New Task
              </button>
              <button className="close-modal-btn" onClick={closeTaskModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav current="calendar" />
    </div>
  );
}
