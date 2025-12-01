"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

export interface UserData {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export function useUserData() {
  const { data: session } = useSession();
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    // Try to get user data from localStorage first
    const savedUser = localStorage.getItem("taskflow-user");
    if (savedUser) {
      setUserData(JSON.parse(savedUser));
    } else if (session?.user) {
      // Fall back to session data
      const userFromSession: UserData = {
        id: session.user.id || Date.now().toString(),
        name: session.user.name || session.user.email?.split("@")[0] || "User",
        email: session.user.email || "",
        createdAt: new Date().toISOString(),
      };
      setUserData(userFromSession);
      localStorage.setItem("taskflow-user", JSON.stringify(userFromSession));
    }
  }, [session]);

  const updateUserData = (updates: Partial<UserData>) => {
    setUserData((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      localStorage.setItem("taskflow-user", JSON.stringify(updated));
      return updated;
    });
  };

  const getFirstName = () => {
    return userData?.name?.split(" ")[0] || "User";
  };

  return { userData, updateUserData, getFirstName };
}
