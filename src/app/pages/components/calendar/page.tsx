// app/pages/calendar/page.tsx
"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isToday,
} from "date-fns";
import { useTasks } from "../../../../ContextProvider";
import { useRouter } from "next/navigation";
import BottomNav from "../bottomNav/page";
import "../app/styles/calendar/page.css";

export default function CalendarPage() {
  const router = useRouter();
  const { tasks } = useTasks();

  // State is now in URL + memory only — no localStorage!
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayOffset = getDay(monthStart);

  const getTasksForDay = (date: Date) => {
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

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setShowTaskModal(true);
  };

  const closeModal = () => {
    setShowTaskModal(false);
    setSelectedDate(null);
  };

  const getTaskColor = (task: any) => {
    if (task.status === "completed") return "#10b981";
    if (task.status === "pending") return "#f59e0b";
    if (task.priority === "high") return "#ef4444";
    if (task.priority === "medium") return "#f59e0b";
    return "#3b82f6";
  };

  const selectedTasks = selectedDate ? getTasksForDay(selectedDate) : [];

  return (
    <div className="page-container">
      <div className="calendar-page">
        {/* Header */}
        <header className="calendar-header">
          <div className="header-top">
            <h1 className="page-title">Calendar</h1>
            <button
              className="add-event-btn"
              onClick={() => router.push("/pages/components/newTask")}
            >
              <Plus size={20} /> Add event
            </button>
          </div>
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input type="text" placeholder="Search" className="search-input" />
            <kbd className="kbd">K</kbd>
          </div>
        </header>

        {/* Calendar Body */}
        <div className="calendar-body">
          <div className="month-header">
            <h2 className="month-title">{format(currentDate, "MMMM yyyy")}</h2>
            <div className="month-controls">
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

          <div className="weekdays">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="weekday">
                {d}
              </div>
            ))}
          </div>

          <div className="days-grid">
            {Array.from({
              length: startDayOffset === 0 ? 6 : startDayOffset - 1,
            }).map((_, i) => (
              <div key={`empty-${i}`} className="day-cell empty" />
            ))}

            {monthDays.map((date) => {
              const dayTasks = getTasksForDay(date);
              const today = isToday(date);
              const isSelected =
                selectedDate &&
                date.toDateString() === selectedDate.toDateString();

              return (
                <div
                  key={date.toISOString()}
                  className={`day-cell ${today ? "today" : ""} ${
                    isSelected ? "selected" : ""
                  } ${dayTasks.length > 0 ? "has-tasks" : ""}`}
                  onClick={() => handleDateClick(date)}
                >
                  <span className={`day-number ${today ? "today-number" : ""}`}>
                    {format(date, "d")}
                  </span>
                  {dayTasks.length > 0 && (
                    <div className="task-dots">
                      {dayTasks.slice(0, 4).map((task) => (
                        <div
                          key={task.id}
                          className="dot"
                          style={{ backgroundColor: getTaskColor(task) }}
                        />
                      ))}
                      {dayTasks.length > 4 && (
                        <span className="more-tasks">
                          +{dayTasks.length - 4}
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
        <div className="task-modal-overlay" onClick={closeModal}>
          <div className="task-modal" onClick={(e) => e.stopPropagation()}>
            <div className="task-modal-header">
              <h3>Tasks for {format(selectedDate, "MMMM d, yyyy")}</h3>
              <button onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            <div className="task-list">
              {selectedTasks.length === 0 ? (
                <p>No tasks for this date</p>
              ) : (
                selectedTasks.map((task) => (
                  <div key={task.id} className="task-item">
                    <div
                      className="task-color"
                      style={{ backgroundColor: getTaskColor(task) }}
                    ></div>
                    <div>
                      <h4>{task.title}</h4>
                      <p>
                        {task.status} • {task.priority}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button onClick={() => router.push("/pages/components/newTask")}>
              Add Task
            </button>
          </div>
        </div>
      )}

      <BottomNav current="calendar" />
    </div>
  );
}
