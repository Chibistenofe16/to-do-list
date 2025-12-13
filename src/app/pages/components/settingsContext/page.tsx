// contexts/SettingsContext.tsx
"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useUserData } from "../../../../../hooks/useUserData"; // Import the custom hook

export interface CustomReminder {
  id: string;
  title: string;
  time: string;
  days: string[];
  enabled: boolean;
  createdAt: string;
}

export interface TimeSettings {
  dailySummaryTime: string;
  weeklyReportDay: string;
  weeklyReportTime: string;
  overdueTaskFrequency: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  occupation: string;
  profileImage: string | null;
}

export interface ProfileSettings {
  reminders: {
    taskDueReminders: boolean;
    dailySummary: boolean;
    weeklyReport: boolean;
    overdueTasks: boolean;
    customReminders: CustomReminder[];
  };
  timeSettings: TimeSettings;
  notifications: {
    pushNotifications: boolean;
    emailNotifications: boolean;
    smsAlerts: boolean;
    taskUpdates: boolean;
    teamMessages: boolean;
  };
  helpSupport: {
    enabled: boolean;
  };
  alerts: {
    enabled: boolean;
    list: Alert[];
  };
  userProfile: UserProfile;
}

export interface Alert {
  id: string;
  type: "info" | "warning" | "error" | "success";
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface SettingsContextType {
  settings: ProfileSettings;
  updateReminderSetting: (
    key: keyof ProfileSettings["reminders"],
    value: boolean
  ) => void;
  updateNotificationSetting: (
    key: keyof ProfileSettings["notifications"],
    value: boolean
  ) => void;
  updateHelpSupport: (enabled: boolean) => void;
  updateAlertsEnabled: (enabled: boolean) => void;
  updateAlertsList: (alerts: Alert[]) => void;
  markAlertAsRead: (alertId: string) => void;
  markAllAlertsAsRead: () => void;
  clearAllAlerts: () => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  // New functions for custom reminders
  addCustomReminder: (reminder: CustomReminder) => void;
  updateCustomReminder: (
    reminderId: string,
    updates: Partial<CustomReminder>
  ) => void;
  deleteCustomReminder: (reminderId: string) => void;
  // New functions for time settings
  updateTimeSetting: (key: keyof TimeSettings, value: string) => void;
  updateAllTimeSettings: (timeSettings: Partial<TimeSettings>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);

const defaultTimeSettings: TimeSettings = {
  dailySummaryTime: "09:00",
  weeklyReportDay: "monday",
  weeklyReportTime: "10:00",
  overdueTaskFrequency: "2 hours",
};

const defaultSettings: ProfileSettings = {
  reminders: {
    taskDueReminders: true,
    dailySummary: true,
    weeklyReport: false,
    overdueTasks: true,
    customReminders: [],
  },
  timeSettings: defaultTimeSettings,
  notifications: {
    pushNotifications: false,
    emailNotifications: true,
    smsAlerts: false,
    taskUpdates: true,
    teamMessages: true,
  },
  helpSupport: {
    enabled: true,
  },
  alerts: {
    enabled: true,
    list: [
      {
        id: "1",
        type: "info",
        title: "New Feature Available",
        message: "Team collaboration features are now available",
        time: "2 hours ago",
        read: true,
      },
      {
        id: "2",
        type: "warning",
        title: "Task Deadline Approaching",
        message: "Project Design Review is due tomorrow",
        time: "5 hours ago",
        read: false,
      },
      {
        id: "3",
        type: "error",
        title: "Sync Failed",
        message: "Failed to sync tasks with cloud",
        time: "1 day ago",
        read: true,
      },
      {
        id: "4",
        type: "success",
        title: "Task Completed",
        message: "Website Redesign task marked as completed",
        time: "2 days ago",
        read: true,
      },
    ],
  },
  userProfile: {
    firstName: "Joel",
    lastName: "Afe",
    email: "joel@example.com",
    occupation: "Electrical Engineer",
    profileImage: null,
  },
};

// Helper function to migrate old settings to new format
const migrateSettings = (savedSettings: any): ProfileSettings => {
  if (!savedSettings) return defaultSettings;
  // Migrate user profile
  if (!savedSettings.userProfile) {
    savedSettings.userProfile = defaultSettings.userProfile;
  }
  // Migrate custom reminders
  if (!savedSettings.reminders?.customReminders) {
    savedSettings.reminders = {
      ...savedSettings.reminders,
      customReminders: [],
    };
  }
  // Migrate time settings
  if (!savedSettings.timeSettings) {
    savedSettings.timeSettings = defaultTimeSettings;
  }
  return savedSettings as ProfileSettings;
};

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { userData } = useUserData(); // Get user data from signup/login
  const [settings, setSettings] = useState<ProfileSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  // Update user profile when userData changes - FIXED VERSION
  useEffect(() => {
    if (userData && typeof userData === "object") {
      try {
        // Extract name safely - handle different possible structures
        const userName =
          userData.name ||
          userData.fullName ||
          userData.displayName ||
          userData.username ||
          "";
        const userEmail = userData.email || "";

        // Split name into parts safely
        const nameParts = userName.toString().split(" ");
        const firstName = nameParts[0] || "User";
        const lastName = nameParts.slice(1).join(" ") || "";

        const updatedUserProfile = {
          firstName,
          lastName,
          email: userEmail,
          occupation: settings.userProfile.occupation, // Keep existing occupation
          profileImage: settings.userProfile.profileImage, // Keep existing image
        };

        setSettings((prev) => ({
          ...prev,
          userProfile: updatedUserProfile,
        }));

        // Save updated settings to localStorage
        if (isLoaded) {
          localStorage.setItem(
            "taskflow-settings",
            JSON.stringify({
              ...settings,
              userProfile: updatedUserProfile,
            })
          );
        }
      } catch (error) {
        console.error("Error updating user profile from userData:", error);
        // Don't crash if userData structure is unexpected
      }
    }
  }, [
    userData,
    isLoaded,
    settings.userProfile.occupation,
    settings.userProfile.profileImage,
  ]);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem("taskflow-settings");
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        const migratedSettings = migrateSettings(parsedSettings);
        setSettings(migratedSettings);
      } catch (error) {
        console.error("Error loading settings from localStorage:", error);
        // If there's an error, use default settings
        setSettings(defaultSettings);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("taskflow-settings", JSON.stringify(settings));
    }
  }, [settings, isLoaded]);

  const updateReminderSetting = (
    key: keyof ProfileSettings["reminders"],
    value: boolean
  ) => {
    setSettings((prev) => ({
      ...prev,
      reminders: {
        ...prev.reminders,
        [key]: value,
      },
    }));
  };

  const updateNotificationSetting = (
    key: keyof ProfileSettings["notifications"],
    value: boolean
  ) => {
    setSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value,
      },
    }));
  };

  const updateHelpSupport = (enabled: boolean) => {
    setSettings((prev) => ({
      ...prev,
      helpSupport: {
        enabled,
      },
    }));
  };

  const updateAlertsEnabled = (enabled: boolean) => {
    setSettings((prev) => ({
      ...prev,
      alerts: {
        ...prev.alerts,
        enabled,
      },
    }));
  };

  const updateAlertsList = (alerts: Alert[]) => {
    setSettings((prev) => ({
      ...prev,
      alerts: {
        ...prev.alerts,
        list: alerts,
      },
    }));
  };

  const markAlertAsRead = (alertId: string) => {
    setSettings((prev) => ({
      ...prev,
      alerts: {
        ...prev.alerts,
        list: prev.alerts.list.map((alert) =>
          alert.id === alertId ? { ...alert, read: true } : alert
        ),
      },
    }));
  };

  const markAllAlertsAsRead = () => {
    setSettings((prev) => ({
      ...prev,
      alerts: {
        ...prev.alerts,
        list: prev.alerts.list.map((alert) => ({ ...alert, read: true })),
      },
    }));
  };

  const clearAllAlerts = () => {
    setSettings((prev) => ({
      ...prev,
      alerts: {
        ...prev.alerts,
        list: [],
      },
    }));
  };

  const updateUserProfile = (profile: Partial<UserProfile>) => {
    setSettings((prev) => ({
      ...prev,
      userProfile: {
        ...prev.userProfile,
        ...profile,
      },
    }));
  };

  // NEW: Custom Reminder Functions
  const addCustomReminder = (reminder: CustomReminder) => {
    setSettings((prev) => ({
      ...prev,
      reminders: {
        ...prev.reminders,
        customReminders: [
          ...prev.reminders.customReminders,
          {
            ...reminder,
            createdAt: new Date().toISOString(),
          },
        ],
      },
    }));
  };

  const updateCustomReminder = (
    reminderId: string,
    updates: Partial<CustomReminder>
  ) => {
    setSettings((prev) => ({
      ...prev,
      reminders: {
        ...prev.reminders,
        customReminders: prev.reminders.customReminders.map((reminder) =>
          reminder.id === reminderId ? { ...reminder, ...updates } : reminder
        ),
      },
    }));
  };

  const deleteCustomReminder = (reminderId: string) => {
    setSettings((prev) => ({
      ...prev,
      reminders: {
        ...prev.reminders,
        customReminders: prev.reminders.customReminders.filter(
          (reminder) => reminder.id !== reminderId
        ),
      },
    }));
  };

  // NEW: Time Settings Functions
  const updateTimeSetting = (key: keyof TimeSettings, value: string) => {
    setSettings((prev) => ({
      ...prev,
      timeSettings: {
        ...prev.timeSettings,
        [key]: value,
      },
    }));
  };

  const updateAllTimeSettings = (timeSettings: Partial<TimeSettings>) => {
    setSettings((prev) => ({
      ...prev,
      timeSettings: {
        ...prev.timeSettings,
        ...timeSettings,
      },
    }));
  };

  // Don't render children until settings are loaded
  if (!isLoaded) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateReminderSetting,
        updateNotificationSetting,
        updateHelpSupport,
        updateAlertsEnabled,
        updateAlertsList,
        markAlertAsRead,
        markAllAlertsAsRead,
        clearAllAlerts,
        updateUserProfile,
        // New functions
        addCustomReminder,
        updateCustomReminder,
        deleteCustomReminder,
        updateTimeSetting,
        updateAllTimeSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};

// Add default export to fix TypeScript error
export default SettingsProvider;
