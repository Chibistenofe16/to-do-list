// contexts/TaskContext.tsx
"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

export interface Task {
  id: string;
  title: string;
  description: string;
  date: Date;
  timeZone: string;
  startTime: string;
  endTime: string;
  categories: string[];
  coworkers: string[];
  progress: number;
  deadline: string;
  status: "ongoing" | "completed" | "pending";
  priority: "low" | "medium" | "high";
  totalSubtasks: number;
  completedSubtasks: number;
  repeatDays: string[];
  isRecurring: boolean;
  recurrenceType: "daily-reset" | "continuous";
  originalTaskId?: string;
  lastResetDate?: string; // Track when it was last reset
  isActiveInstance?: boolean; // Track if this is the current active instance
}

interface TaskContextType {
  tasks: Task[];
  addTask: (
    task: Omit<
      Task,
      | "id"
      | "progress"
      | "deadline"
      | "status"
      | "completedSubtasks"
      | "originalTaskId"
      | "lastResetDate"
      | "isActiveInstance"
    > & {
      totalSubtasks?: number;
      recurrenceType?: "daily-reset" | "continuous";
    },
  ) => void;
  updateTaskProgress: (taskId: string, progress: number) => void;
  updateTaskStatus: (taskId: string, status: Task["status"]) => void;
  updateSubtasks: (
    taskId: string,
    completedSubtasks: number,
    totalSubtasks: number,
  ) => void;
  getOngoingTasks: () => Task[];
  getCompletedTasks: () => Task[];
  deleteTask: (taskId: string) => void;
  completeDailyTask: (taskId: string) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [lastResetCheck, setLastResetCheck] = useState<string>(
    new Date().toDateString(),
  );

  // Load tasks from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem("taskflow-tasks");
    const savedLastReset = localStorage.getItem("taskflow-last-reset");

    if (savedTasks) {
      try {
        const parsedTasks = JSON.parse(savedTasks);
        const tasksWithDates = parsedTasks.map((task: any) => ({
          ...task,
          date: new Date(task.date),
          lastResetDate: task.lastResetDate
            ? new Date(task.lastResetDate)
            : undefined,
        }));
        setTasks(tasksWithDates);
      } catch (error) {
        console.error("Error loading tasks from localStorage:", error);
      }
    }

    if (savedLastReset) {
      setLastResetCheck(savedLastReset);
    }
  }, []);

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Save last reset check to localStorage
  useEffect(() => {
    localStorage.setItem("taskflow-last-reset", lastResetCheck);
  }, [lastResetCheck]);

  // NEW: Improved daily reset logic - only runs once per day
  useEffect(() => {
    const checkDailyReset = () => {
      const now = new Date();
      const currentDate = now.toDateString();

      // Only run once per day
      if (currentDate === lastResetCheck) {
        return;
      }

      console.log("Running daily reset check...", currentDate);
      setLastResetCheck(currentDate);

      // FIXED: Added explicit TypeScript types for prev parameter
      setTasks((prev: Task[]): Task[] => {
        const updatedTasks = prev.map((task: Task): Task => {
          // Skip non-recurring tasks
          if (!task.isRecurring) {
            return task;
          }

          // For daily-reset tasks
          if (task.recurrenceType === "daily-reset") {
            const lastReset = task.lastResetDate
              ? new Date(task.lastResetDate).toDateString()
              : null;

            // If we haven't reset today and it's one of the repeat days
            if (lastReset !== currentDate) {
              const dayOfWeek = now.getDay();
              const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
              const todayKey = dayKeys[dayOfWeek];

              if (task.repeatDays.includes(todayKey)) {
                // Reset the task for today
                console.log("Resetting daily task:", task.title);
                return {
                  ...task,
                  status: "ongoing",
                  progress: 0,
                  completedSubtasks: 0,
                  date: new Date(now), // Today's date
                  lastResetDate: now.toISOString(),
                  isActiveInstance: true,
                };
              } else {
                // Not a repeat day today, hide the task
                return {
                  ...task,
                  isActiveInstance: false,
                };
              }
            }
          }

          return task;
        });

        // Filter out completed daily-reset tasks that aren't for today
        return updatedTasks.filter((task: Task): boolean => {
          if (task.isRecurring && task.recurrenceType === "daily-reset") {
            const taskDate = new Date(task.date).toDateString();
            const isToday = taskDate === currentDate;
            const isActive = task.isActiveInstance !== false;

            // Keep task if it's for today OR if it's not completed yet
            return isToday || (isActive && task.status !== "completed");
          }
          return true;
        });
      });
    };

    // Check immediately on load
    checkDailyReset();

    // Set up interval to check every hour (more efficient)
    const interval = setInterval(checkDailyReset, 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, [lastResetCheck]);

  const addTask = (taskData: any) => {
    // If it's a recurring task, create only ONE instance (the next occurrence)
    if (taskData.isRecurring && taskData.repeatDays.length > 0) {
      const nextTask = createNextRecurringInstance(taskData);
      if (nextTask) {
        setTasks((prev: Task[]): Task[] => [...prev, nextTask]);
      }
    } else {
      // Single task
      const newTask: Task = {
        ...taskData,
        id: Date.now().toString(),
        progress: 0,
        deadline: calculateDeadline(taskData.date),
        status: "ongoing",
        totalSubtasks: taskData.totalSubtasks || 1,
        completedSubtasks: 0,
        recurrenceType: taskData.recurrenceType || "continuous",
        originalTaskId: undefined,
        lastResetDate: undefined,
        isActiveInstance: true,
      };
      setTasks((prev: Task[]): Task[] => [...prev, newTask]);
    }
  };

  // NEW: Create only the next recurring instance instead of all of them
  const createNextRecurringInstance = (taskData: any): Task | null => {
    const daysOfWeek = [
      { key: "sun", index: 0 },
      { key: "mon", index: 1 },
      { key: "tue", index: 2 },
      { key: "wed", index: 3 },
      { key: "thu", index: 4 },
      { key: "fri", index: 5 },
      { key: "sat", index: 6 },
    ];

    const originalTaskId = Date.now().toString();
    const nextDate = getNextOccurrenceDate(taskData.repeatDays);

    if (!nextDate) return null;

    return {
      ...taskData,
      id: `${originalTaskId}-${nextDate.getTime()}`, // Unique ID with timestamp
      date: nextDate,
      progress: 0,
      deadline: calculateDeadline(nextDate),
      status: "ongoing",
      totalSubtasks: taskData.totalSubtasks || 1,
      completedSubtasks: 0,
      isRecurring: true,
      recurrenceType: taskData.recurrenceType || "continuous",
      originalTaskId,
      lastResetDate: new Date().toISOString(),
      isActiveInstance: true,
    };
  };

  // NEW: Find the next occurrence date for recurring tasks
  const getNextOccurrenceDate = (repeatDays: string[]): Date | null => {
    const today = new Date();
    const daysOfWeek = [
      { key: "sun", index: 0 },
      { key: "mon", index: 1 },
      { key: "tue", index: 2 },
      { key: "wed", index: 3 },
      { key: "thu", index: 4 },
      { key: "fri", index: 5 },
      { key: "sat", index: 6 },
    ];

    const todayKey = daysOfWeek[today.getDay()].key;

    // Check if today is a repeat day
    if (repeatDays.includes(todayKey)) {
      return new Date(today); // Return today
    }

    // Find the next repeat day
    for (let i = 1; i <= 7; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      const nextDayKey = daysOfWeek[nextDate.getDay()].key;

      if (repeatDays.includes(nextDayKey)) {
        return nextDate;
      }
    }

    return null;
  };

  const completeDailyTask = (taskId: string) => {
    setTasks((prev: Task[]): Task[] =>
      prev.map((task: Task): Task => {
        if (task.id === taskId) {
          const updatedTask = {
            ...task,
            status: "completed" as const,
            progress: 100,
            completedSubtasks: task.totalSubtasks,
          };

          // For daily-reset tasks, mark as completed but keep for today
          if (task.recurrenceType === "daily-reset") {
            return updatedTask;
          }

          return updatedTask;
        }
        return task;
      }),
    );
  };

  const updateTaskProgress = (taskId: string, progress: number) => {
    setTasks((prev: Task[]): Task[] =>
      prev.map((task: Task): Task => {
        if (task.id === taskId) {
          const updatedTask = { ...task, progress };
          // Auto-complete if progress is 100%
          if (progress >= 100) {
            updatedTask.status = "completed";
            updatedTask.completedSubtasks = task.totalSubtasks;
          }
          return updatedTask;
        }
        return task;
      }),
    );
  };

  const updateTaskStatus = (taskId: string, status: Task["status"]) => {
    setTasks((prev: Task[]): Task[] =>
      prev.map((task: Task): Task => {
        if (task.id === taskId) {
          const updatedTask = { ...task, status };
          if (status === "completed") {
            updatedTask.progress = 100;
            updatedTask.completedSubtasks = task.totalSubtasks;
          } else if (status === "ongoing") {
            // Reset progress if going back to ongoing
            updatedTask.progress = 0;
            updatedTask.completedSubtasks = 0;
          }
          return updatedTask;
        }
        return task;
      }),
    );
  };

  const updateSubtasks = (
    taskId: string,
    completedSubtasks: number,
    totalSubtasks: number,
  ) => {
    setTasks((prev: Task[]): Task[] =>
      prev.map((task: Task): Task => {
        if (task.id === taskId) {
          const progress =
            totalSubtasks > 0
              ? Math.round((completedSubtasks / totalSubtasks) * 100)
              : 0;

          const updatedTask = {
            ...task,
            completedSubtasks,
            totalSubtasks,
            progress,
          };

          // Auto-update status based on progress
          if (progress >= 100) {
            updatedTask.status = "completed";
          } else if (progress > 0) {
            updatedTask.status = "ongoing";
          }

          return updatedTask;
        }
        return task;
      }),
    );
  };

  const getOngoingTasks = () => {
    return tasks.filter(
      (task) => task.status === "ongoing" && task.isActiveInstance !== false, // Only show active instances
    );
  };

  const getCompletedTasks = () => {
    return tasks.filter(
      (task) => task.status === "completed" && task.isActiveInstance !== false, // Only show active instances
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev: Task[]): Task[] =>
      prev.filter((task) => task.id !== taskId),
    );
  };

  const calculateDeadline = (date: Date): string => {
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 day left";
    if (diffDays > 1) return `${diffDays} days left`;
    if (diffDays === -1) return "1 day overdue";
    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    return "Today";
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        updateTaskProgress,
        updateTaskStatus,
        updateSubtasks,
        getOngoingTasks,
        getCompletedTasks,
        deleteTask,
        completeDailyTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
};
