"use client";

import { useState, useEffect } from "react";

// Define the UserData interface
export interface UserData {
  name: string;
  email: string;
  fullName?: string; // Optional alternative
  displayName?: string; // Optional alternative
  username?: string; // Optional alternative
  // Add any other properties your user object might have
  image?: string | null;
  id?: string;
  avatar?: string | null;
}

export function useUserData() {
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    // Get user data from your auth system
    const fetchUserData = async () => {
      try {
        // Example 1: Get from localStorage (if you store it there)
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUserData(parsedUser);
        }

        // Example 2: Get from session (if using NextAuth)
        // const session = await getSession();
        // if (session?.user) {
        //   setUserData(session.user as UserData);
        // }

        // Example 3: Fetch from API
        // const response = await fetch('/api/user');
        // const data = await response.json();
        // setUserData(data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, []);

  const getFirstName = (): string => {
    if (!userData) return "";

    // Try to get name from various possible fields
    const fullName =
      userData.name ||
      userData.fullName ||
      userData.displayName ||
      userData.username ||
      "";
    return fullName.split(" ")[0] || "";
  };

  return {
    userData,
    getFirstName,
  };
}
